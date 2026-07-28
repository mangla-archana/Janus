import axios from "axios";
import { ActionBase } from "../../framework/ActionBase";
import type { MimeFormat } from "../../framework/MimeFormat";
import path from "path";
import logger from "../../config/logger";

export default class RepositoryFilesDownload extends ActionBase {
  override async act(): Promise<void> {
    try {
      const fileID = this.pRequest.getParameter("FileID");
      const fileName = this.pRequest.getParameter("FileName");

      if (!fileID) {
        this.pResponse.fault("3005", "File ID cannot be blank");
        return;
      }

      if (!fileName) {
        this.pResponse.fault("3005", "File Name cannot be blank");
        return;
      }
      const format: MimeFormat = path
        .extname(fileName)
        .slice(1)
        .toLowerCase() as MimeFormat;

      const param = {
        id: fileID,
        fileName: fileName,
        fileFormat: format,
      };
      const res = await downloadFile(param);

      if (!res.success) {
        this.pResponse.fault(
          "3005",
          "DownloadRepositoryFile Failed: " + res.msg
        );
      }

      this.setContent(res.downloadedData, fileName, format);
      this.pResponse.success("2005", "DownloadRepositoryFile was successfull");
    } catch (e) {
      this.pResponse.fault("3005", "DownloadRepositoryFile failed " + e);
    }
  }
}

async function downloadFile(param: any): Promise<any> {
  try {

    let ARC_API = process.env["ARCRepositoryDownload"] || "";
    ARC_API = ARC_API.replace("&1", param.id);
    const options = {
      responseType: getResponseType(param.fileFormat),
    };
   
    const response = await axios.get(ARC_API, options);
    
    return {
      success: true,
      msg: "",
      downloadedData: response.data,
    };
  } catch (e) {
    logger.error("Error downloading file", e);
    return {
      success: false,
      msg: "Error downloading file:" + e,
      downloadedData: "",
    };
  }
}

function getResponseType(format: string): any {
  switch (format.toLowerCase()) {
    case "json":
    case "xml":
    case "txt":
    case "html":
    case "csv":
      return "text"; // Text-based formats (XML, text, HTML, CSV)
    case "png":
    case "jpeg":
    case "bmp":
    case "ico":
    case "pdf":
    case "xlsx":
    case "docx":
    case "zip":
    case "rar":
      return "arraybuffer"; // Binary formats (images, PDFs, ZIP, etc.)
    case "htm":
      return "text"; // HTM files are treated as text
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}
