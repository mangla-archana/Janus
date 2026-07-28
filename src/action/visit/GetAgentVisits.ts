import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";
import  sql  from "mssql";

export default class  GetAgentVisits extends ActionBase {
  override async act(): Promise<void> {

    try {
      const agentID = this.pRequest.getParameter("AgentID");
      const db = await getPool();
      const visitReq = db.request(); 
      const uid = this.pRequest.UID;

      visitReq.input("AgentID", sql.VarChar(200), agentID);
      visitReq.input("UID", sql.VarChar(200), uid);
      const result = await visitReq.execute("spGetAgentVisits");
      const sets = result.recordsets as sql.IRecordSet<any>[];

      const message = sets[1]?.[0]?.Message ?? null;

      if (message === 'SUCCESS') {
          const visits = sets[0];
          const dataset = {
              data: {
                 visits: visits   
                    },
             };
          this.setContent(dataset);
          this.pResponse.success("3005",result.recordset.length + " Agent Visit(s) were returned.");
       } else {
          this.pResponse.fault("3005", "agentVisitGet was unsuccessful." );
       } 
    }catch (err) {
      this.pResponse.fault("3005", "agentVisitGet was unsuccessful. " + err);
    }
  }

}


