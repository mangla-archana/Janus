import axios from "axios";
import { ActionBase } from "../../framework/ActionBase";
import logger from "../../config/logger";

export default class RepositoryFilesDelete extends ActionBase {
  override async act(): Promise<void> {
    try {
      const ids = this.pRequest.getParameter("ID");
      const res: any = await deleteFile(ids);
    
      if (!res.lFileDeleted) {
        this.pResponse.fault(
          "3005",
          "Delete ARC repository file failed." + res.msg
        );
      }
      this.pResponse.success("3005", "Delete Repository File was successfull");
    } catch (e) {
      this.pResponse.fault("3005", "RepositoryFilesDelete failed. " + e);
    }
  }
}

async function deleteFile(id: any): Promise<any> {
  try {
    let ARC_API = process.env["ARCRepositoryDeleteFile"] || "";
    ARC_API = ARC_API.replace("&1", id);

    const response = await axios.delete(ARC_API, {
      data: {
        ids: [id],
      },
    });

    return {
      isFileDeleted: true,
      msg: response.data,
    };
  } catch (e) {
    logger.error("Error in deleting file:", e);
    return {
      isFileDeleted: false,
      msg: e,
    };
  }
}

