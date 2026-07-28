import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";

export default class TemplatesGet extends ActionBase {
  override async act(): Promise<void> {
    try {
      const templateID = this.pRequest.getParameter("TemplateID");
      const agentID = this.pRequest.getParameter("agentID");
      const activeOnly = this.pRequest.getParameter("ActiveOnly");

      const db = await getPool();
      const templateReq = db.request();
      templateReq.input("pcTemplateID", templateID);
      templateReq.input("pcAgentID", agentID);
      templateReq.input("plActiveOnly", activeOnly);

      const templatesResult = await templateReq.query(`
        SELECT *
        FROM template
        WHERE templateID = CASE WHEN @pcTemplateID = 0 THEN templateID ELSE @pcTemplateID END
          AND agentID = CASE WHEN @pcAgentID = 0 THEN agentID ELSE @pcAgentID END
          AND active = CASE WHEN @plActiveOnly = 1 THEN active ELSE 1 END
      `);

      const templates = templatesResult.recordset;

      if (templates.length === 0) {
        const dataset = {
          data: {
            template: [],
            templatefield: [],
            templatecontent: [],
            templateproduct: [],
          },
        };
        this.setContent(dataset);
        this.pResponse.success("3005", "TemplateGet was successful");
        return;
      }

      const templateIDs = templates
        .map((t) => t.templateid)
        .filter((id) => id !== null && id !== undefined)
        .join(",");

      const [fieldsResult, contentsResult, productsResult] = await Promise.all([
        db
          .request()
          .query(
            `SELECT * FROM templateField WHERE templateID IN (${templateIDs})`
          ),
        db
          .request()
          .query(
            `SELECT * FROM templateContent WHERE templateID IN (${templateIDs})`
          ),
        db
          .request()
          .query(
            `SELECT * FROM templateProduct WHERE templateID IN (${templateIDs})`
          ),
      ]);

      const dataset = {
        data: {
          template: templates,
          templatefield: fieldsResult.recordset,
          templatecontent: contentsResult.recordset,
          templateproduct: productsResult.recordset,
        },
      };

      this.setContent(dataset);
      this.pResponse.success(
        "3005",
        templatesResult.recordset.length + " Template(s) were returned."
      );
    } catch (err) {
      this.pResponse.fault("3005", "TemplateGet was unsuccessful. " + err);
    }
  }
}
