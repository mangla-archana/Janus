import axios from "axios";
import { ActionBase } from "../../framework/ActionBase";
import { create } from "xmlbuilder2";
import logger from "../../config/logger";
import { getPool } from "../../db/pool";
import { ArcToCompassSchema } from "../../schemas/repository.schema";
import { z, ZodError } from "zod";

export default class RepositoryFilesModify extends ActionBase {
  override async act(): Promise<void> {
    try {
      const body: any = this.pRequest.getBodyContent();
      if (!body) {
        this.pResponse.fault("3005", "Body cannot be empty");
        return;
      }

      if (body.data.document.length === 0) {
        this.pResponse.fault("3005", "Document record not provided.");
        return;
      }
      const param = {
        documents: [...body.data.document],
      };
      const res: any = await modifyFile(param);
    
      if (!res.isSuccess) {
        this.pResponse.fault(
          "3005",
          "Modify ARC repository file failed." + res.msg
        );
        return;
      }

      if (res.repositoryFilesList.length) {
        const dataset = {
          data: {
            repository: [...res.repositoryFilesList],
          },
        };
        this.setContent(dataset);
      }

      this.pResponse.success("2000", "Modify Repository File was successfull");
    } catch (e) {
      this.pResponse.fault("3005", "RepositoryFileModify failed " + e);
    }
  }
}

async function modifyFile(param: { documents: any[] }) {
  try {
    const ARC_API = process.env["ARCRepositoryModifyFile"] || "";

    // Build XML asynchronously
    const root = create({ version: "1.0" }).ele("documents");

    // Fetch the necessary jobTran data only once
    const db = await getPool();
    const jobTranReq = db.request();
    jobTranReq.input("agentFileID", param.documents?.[0]?.entityID);

    const jobTran = await jobTranReq.query(`
          SELECT TOP 1 createddate 
          FROM jobtran
          WHERE agentfileID = @agentFileID
            AND action = 'fileModify'
          ORDER BY createddate DESC;
        `);

    for (const doc of param.documents) {
      const normalizedDoc = normalizeDocumentCaseInsensitive(doc);
      root.ele("document").att(normalizedDoc);
    }

    const xml = root.end({ prettyPrint: true }).trim();

    const response = await axios.post(ARC_API, xml, {
      headers: { "Content-Type": "application/xml" },
      transformRequest: (data) => data, // send raw XML
    });
    
    const rec = response.data.map(cleanBackingFields);
    rec[0].isOutdated = false;

    const JobTranCreatedDate = new Date(jobTran.recordset[0]?.createddate);
    const docCreatedDate = new Date(rec.CreatedDate);

    if (JobTranCreatedDate < docCreatedDate) {
      rec[0].isOutdated = true;
    }

    return {
      isSuccess: true,
      msg: "",
      repositoryFilesList: ArcToCompassSchema.parse(rec),
    };
  } catch (e) {
    logger.error("Error", e);
    return {
      isSuccess: false,
      msg: (e instanceof ZodError)? "Schema validation failed." : e,
      repositoryFilesList: "",
    };
  }
}

function normalizeDocumentCaseInsensitive(doc: Record<string, any>) {
  const normalized: Record<string, any> = {};

  for (const key in doc) {
    const lowerKey = key.toLowerCase(); // make it case-insensitive
    const targetAttr = EXPECTED_ATTRIBUTES[lowerKey];

    if (targetAttr) {
      let value = doc[key];

      // handle null or undefined
      if (value === null || value === undefined) value = "";

      // convert boolean to "true"/"false" string
      if (typeof value === "boolean") value = value.toString().toLowerCase();

      normalized[targetAttr] = value;
    }
  }

  return normalized;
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

const EXPECTED_ATTRIBUTES: Record<string, string> = {
  identifier: "identifier",
  category: "category",
  entity: "entity",
  entityid: "entityId", // always map to correct case
  name: "name",
  displayname: "displayName",
  folderpath: "folderpath",
  filetype: "filetype",
  filesize: "fileSize",
  createddate: "createdDate",
  createdby: "createdBy",
  modifieddate: "modifiedDate",
  filecount: "fileCount",
  isprivate: "isPrivate",
  content: "content",
  link: "link",
  createdbydesc: "createdByDesc",
  filesizeDesc: "fileSizeDesc",
  filetypedesc: "fileTypeDesc",
  isoutdated: "isOutdated",
};
