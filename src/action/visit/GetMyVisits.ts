import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";

export default class GetMyVisits extends ActionBase {
  override async act(): Promise<void> {

    try {
      const visitDate = this.pRequest.getParameter("VisitDate");
      const UID = this.pRequest.UID;

      const result = validateDateInput(visitDate);

      if (result != null ) {
        this.pResponse.fault("3005", result);
        return;
      }

      const db = await getPool();
      const visitReq = db.request();
      visitReq.input("pdVisitDate", visitDate);
      visitReq.input("pcUID", UID);

      const VisitResult = await visitReq.query(`
        SELECT visitID,name as agentName,visit.agentID,officeID,location,eventType,Notes
        FROM visit left outer join agent on agent.agentID = visit.agentID 
          where visitDate = @pdVisitDate and UserID = @pcUID 
      `);

      const visits = VisitResult.recordset;
        const dataset = {
          data: {
            visits: visits,
            
          },
        };
        this.setContent(dataset);
        this.pResponse.success(
        "3005",
        VisitResult.recordset.length + " visit(s) were returned."
        );
      

    }catch (err) {
      this.pResponse.fault("3005", "MyvisitsGet was unsuccessful. " + err);
    }
  }

}

function validateDateInput(input: string | null | undefined): string | null {
  if (!input || input.trim() === "") {
    return "Date cannot be blank.";
  }

  const dateObject = new Date(input);

  if (isNaN(dateObject.getTime())) {
    return "Invalid date format.";
  }

  // Optionally, add logic for business rules (e.g., date must be in the future)
  if (new Date() < dateObject  ) {
      return "Date must not be in the future.";
  }

  return null; // Return null if validation passes
}
