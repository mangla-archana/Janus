import axios from "axios";
import { ActionBase } from "../../framework/ActionBase";
import logger from "../../config/logger";
import { ArcToCompassSchema } from "../../schemas/repository.schema";
import { getPool } from "../../db/pool";
import { z, ZodError } from "zod";

export default class RepositoryFilesUpload extends ActionBase {
  override async act(): Promise<void> {
    try {
      const user = this.pRequest.getParameter("UserID");
      const isPrivate = this.pRequest.getParameter("isPrivate");
      const entity = this.pRequest.getParameter("Entity");
      const entityID = this.pRequest.getParameter("EntityID");
      const category = this.pRequest.getParameter("category");
      const rawfileName = this.pRequest.getParameter("filename") ?? "";
      const fileName = encodeURIComponent(rawfileName);
      
      const body: any = this.pRequest.getBodyContent();
      if (!body) {
        this.pResponse.fault("3005", "Body cannot be empty");
        return;
      }

      const param = {
        fileName: fileName,
        user: user,
        isPrivate: isPrivate === "yes" ? "True" : "False",
        entity: entity,
        entityID: entityID,
        category: category,
        fileData: body?.data?.ttClob[0]?.lcValue || "",
      };
      const uploadedFileList = await uploadFile(param);
      if (uploadedFileList.length) {
        const dataset = {
          data: {
            CompassDocument: uploadedFileList,
          },
        };
        this.setContent(dataset);
      }
     
      this.pResponse.success(
        "2005",
        uploadedFileList.length + "Repository File(s) Uploaded successfully."
      );
    } catch (e) {
      this.pResponse.fault("3005", "RepositoryFileUpload failed " + e);
    }
  }
}

async function uploadFile(param: any): Promise<any> {
  try {
    let ARC_API = process.env["ARCRepositoryUpload"] || "";
    ARC_API = ARC_API.replace("&1", param.fileName)
      .replace("&2", param.user)
      .replace("&3", param.isPrivate)
      .replace("&4", param.entity)
      .replace("&5", param.entityID)
      .replace("&6", param.category);

    const raw = param.fileData;
    const cleaned = raw.replace(/\s+/g, "").replace(/^data:.*;base64,/, "");

    const buffer = Buffer.from(cleaned, "base64");
    const response = await axios.post(ARC_API, buffer, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": buffer.length,
      },
    });

    const data = [response.data];
    const cleanedData = data.map(cleanBackingFields);

    // Fetch the necessary jobTran data only once
    const db = await getPool();
    const jobTranReq = db.request();
    jobTranReq.input("agentFileID", param.entityID);

    const jobTran = await jobTranReq.query(`
          SELECT TOP 1 createddate 
          FROM jobtran
          WHERE agentfileID = @agentFileID
            AND action = 'fileModify'
          ORDER BY createddate DESC;
        `);

    cleanedData[0].isOutdated = false;

    const JobTranCreatedDate = new Date(jobTran.recordset[0]?.createddate);
    const docCreatedDate = new Date(cleanedData[0].CreatedDate);

    if (JobTranCreatedDate < docCreatedDate) {
      cleanedData[0].isOutdated = true;
    }

    return ArcToCompassSchema.parse(cleanedData);
  } catch (e) {
    logger.error("error", (e instanceof ZodError) ? "Schema validation failed." : e);
  }
}
function cleanBackingFields(obj: any) {
  const newObj: any = {};
  for (const key in obj) {
    let cleanKey = key
      .replace(/<|>/g, "")
      .replace(/k__BackingField/g, "")
      .trim();

    if (cleanKey.toLowerCase() == "id") {
      cleanKey = "Identifier";
    }

    newObj[cleanKey] = obj[key];
  }
  return newObj;
}
