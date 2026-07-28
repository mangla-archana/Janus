import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";
import  sql  from "mssql";

export default class PersonVisitsGet extends ActionBase {
  override async act(): Promise<void> {
    try {
      const personID = this.pRequest.getParameter("personID");
      const uid = this.pRequest.UID;

      const db = await getPool();
      const personVisitReq = db.request();
      personVisitReq.input("piPersonID", personID);
      personVisitReq.input("pcUid", require("mssql").NVarChar(200), uid);

      const visitpersonResult = await personVisitReq.execute("dbo.spGetPersonVisits"); 
      const sets = visitpersonResult.recordsets as sql.IRecordSet<any>[];
      
      const message = sets[1]?.[0]?.Message ?? null;

    if (message === 'SUCCESS') {
      const visitperson = sets[0];
      const dataset = {
        data: {
          visitperson: visitperson
        },
      };
      this.setContent(dataset);
      this.pResponse.success(
        "3005",
        visitpersonResult.recordset.length + " Person Visit(s) were returned."
      );
    }else {
          this.pResponse.fault("3005", "PersonVisitsGet was unsuccessful." );
    }
    } catch (err) {
      this.pResponse.fault("3005", "PersonVisitsGet was unsuccessful. " + err);
    }
  }
}
