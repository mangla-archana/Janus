import logger from "../../config/logger";
import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";
import sql, { MAX } from "mssql";
import { simpleEmail } from "../../utils/mailer"

export default class SaveVisit extends ActionBase {
  override async act(): Promise<void> {

    try {
      const VisitID = this.pRequest.getParameter("VisitID");
      const AgentID = this.pRequest.getParameter("AgentID");
      const OfficeID = this.pRequest.getParameter("OfficeID");
      const Notes = this.pRequest.getParameter("Notes");
      const Location = this.pRequest.getParameter("Location");
      const VisitDate = this.pRequest.getParameter("VisitDate");
      const Uid = this.pRequest.UID;
      const ActionID = this.pRequest.ActionID;


      const db = await getPool();

      const request = (await db).request();
      request.output("visitID", sql.Int, VisitID);
      request.input("AgentID", sql.VarChar(200), AgentID);
      request.input("OfficeID", sql.Int, OfficeID);
      request.input("VisitDate", sql.Date, VisitDate);
      request.output("Note", sql.VarChar(MAX), Notes);
      request.input("Location", sql.VarChar(500), Location);
      request.input("Uid", sql.VarChar(200), Uid);

      const result = await request.execute("spSaveVisit");

      const message = result.recordset[0].Message;

      if (message === 'SUCCESS') {
        const dataset = {
          data: {

            VisitID: result.output.visitID,
            Notes: result.output.Note

          },
        };
        createNamesAndTags(Notes ?? '', ActionID, result.output.visitID ?? '', AgentID ?? '', OfficeID ?? '', Uid)
          .catch(err => logger.info("createNamesAndTags error:", err));
        this.setContent(dataset);
        this.pResponse.success("3005", "Save Visit was successful.");
      } else {
        this.pResponse.fault("3005", result.output.errorMsg);
      }
    } catch (err) {
      this.pResponse.fault("3005", "Save visit was unsuccessful. " + err);
    }
  }
}

async function createNamesAndTags(Notes: string, ActionID: string,
  VisitID: string, AgentID: string, OfficeID: string, Uid: string
) {
  try {
    const extractedValue = { names: "", tags: "" };
    extractNamesAndTags(Notes ?? "", extractedValue);

    const db = await getPool();
    const request = (await db).request();
    request.input("visitID", sql.Int, VisitID);
    request.input("AgentID", sql.VarChar(200), AgentID);
    request.input("Uid", sql.VarChar(200), Uid);
    request.input("Tags", sql.VarChar(1000), extractedValue.tags);
    request.input("Names", sql.VarChar(1000), extractedValue.names);
    request.input("ActionID", sql.VarChar(200), ActionID);
    request.output("Notes", sql.VarChar(MAX), Notes);

    const result = await request.execute("spCreateVisitPerson");
    const message = result.recordset[0].Message;
    if (message === 'SUCCESS') {

    }
  } catch (err) {
    logger.info(err)
    const isSent = await simpleEmail(
      process.env["ALERTS_FROM"] || "",
      process.env["ALERTS_TO"] || "",
      "Tags and Visit Person record Creation failed",
      "Creation of Tags and Visit Person record for visitID " + VisitID + " failed. " + err
    );

    if (isSent) {
      console.log("Email sent successfully");
    } else {
      console.log("Email sending failed");
    }
  }

}

function extractNamesAndTags(
  note: string,
  output: { names: string; tags: string }
): void {

  const nameRegex = /@(\w+)/g;
  const tagRegex = /#(\w+)/g;

  const names: string[] = [];
  const tags: string[] = [];

  let match: RegExpExecArray | null;

  while ((match = nameRegex.exec(note)) !== null) {
    names.push(match[1]!.trim());
  }

  while ((match = tagRegex.exec(note)) !== null) {
    tags.push(match[1]!.trim());
  }

  output.names = names.join(",");
  output.tags = tags.join(",");
}
/*
function extractNames(note: string): string {
  const regex = /@([^;]+);/g;
  const result: string[] = [];

  let match;
  while ((match = regex.exec(note)) !== null) {
    result.push(match[1]!.trim());
  }

  return result.join(",");
}
*/
