import { z, ZodError } from "zod";
import axios from "axios";
import { ActionBase } from "../../framework/ActionBase";
import { getPool } from "../../db/pool";
import logger from "../../config/logger";
import type { CompassRepository } from "../../models/repository";
import { ArcToCompassSchema } from "../../schemas/repository.schema";

export default class RepositoryFilesListGet extends ActionBase {
  override async act(): Promise<void> {
    try {
      const entity = this.pRequest.getParameter("Entity");
      const entityID = this.pRequest.getParameter("EntityID");
      const onlyPublic = this.pRequest.getParameter("OnlyPublic") === "yes";
    
      if (entity == "" || entity == "?") {
        this.pResponse.fault("3005", "Entity cannot be blank");
        return;
      }

      if (entityID == "" || entityID == "?") {
        this.pResponse.fault("3005", "EntityID cannot be blank");
        return;
      }

      const param = {
        entity: entity,
        entityID: entityID,
        onlyPublic: onlyPublic,
      };

      const repositoryFilesList : CompassRepository[] = await fetchRepositoryFilesList(param);

      if (repositoryFilesList.length) {
        const dataset = {
          data: {
            CompassDocument: [...repositoryFilesList],
          },
        };
        this.setContent(dataset);
      }

      this.pResponse.success(
        "2005",
        repositoryFilesList.length + " Repository File"
      );
    } catch (e) {
      this.pResponse.fault("3005", "GetRepositoryFilesList failed " + e);
    }
  }
}

async function fetchRepositoryFilesList(param: any): Promise<CompassRepository[]> {
  try {
    let ARC_API = process.env["ARCRepositoryGetFiles"] || "";
    ARC_API = ARC_API.replace("&1", param.entity)
      .replace("&2", param.entityID)
      .replace("&3", param.onlyPublic);

    const response = await axios.get(ARC_API);
    const data = response.data.map(cleanBackingFields);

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

    // Process each document asynchronously in parallel
    //const filteredData = data.filter((document) => typeof document.FileTypeDesc === "string" && doc.FileTypeDesc.trim() !== "")
    const promises = data.map(async (doc: any) => {
      doc.isOutdated = false;
      
      const JobTranCreatedDate = new Date(jobTran.recordset[0]?.createddate);
      const docCreatedDate = new Date(doc.CreatedDate);
      
      if (JobTranCreatedDate < docCreatedDate) {
        doc.isOutdated = true;
      }
      
      if (
        !doc.FileTypeDesc ||
        (typeof doc.FileTypeDesc === "string" && doc.FileTypeDesc.trim() === "")
      ) {
        return; // Skip this document
      }
      // Fetch user details in parallel for all docs
      const sysUser = await getSysUser(doc.CreatedBy);
      if (sysUser) {
        doc.CreatedByDesc = sysUser.name;
      }
    });

    // Wait for all promises to resolve
    await Promise.allSettled(promises);
    return ArcToCompassSchema.parse(data);
    
  } catch (err: any) {
    throw new Error((err instanceof ZodError) ? "Schema validation failed." : `Failed to fetch data from ARC API. ${err.message}`);
  }
}

async function getSysUser(uid: string) {
  const db = await getPool();
  const sysUserReq = db.request();
  sysUserReq.input("uid", uid);

  try {
    const sysUser = await sysUserReq.query(`
      SELECT name
      FROM sysuser
      WHERE sysuser.uid = @uid`);
    return sysUser.recordset[0];
  } catch (err) {
    logger.error("Error fetching sysUser:", err);
    return null;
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
