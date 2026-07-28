import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";
import  sql  from "mssql";

export default class GetAgentLocations extends ActionBase {
  override async act(): Promise<void> {

    try {
      const longitude = this.pRequest.getParameter("longitude");
      const latitude  = this.pRequest.getParameter("latitude");
      const miles = this.pRequest.getParameter("miles");
      const db = await getPool();
      const visitReq = db.request(); 

      visitReq.input("longitude", sql.VarChar(200), longitude);
      visitReq.input("latitude", sql.VarChar(200), latitude);
      visitReq.input("miles", sql.VarChar(200), miles);
      const result = await visitReq.execute("spGetAgentLocations");

      const sets = result.recordsets as sql.IRecordSet<any>[];
      const message = sets[1]?.[0]?.Message ?? null;

      if (message === 'SUCCESS') {
          const Agents = sets[0];
          const dataset = {
              data: {
                 Agents: Agents   
                    },
             };
          this.setContent(dataset);
          this.pResponse.success("3005",result.recordset.length + " Agent(s) were returned.");
       } 
    }catch (err) {
      this.pResponse.fault("3005", "agentLocationsGet was unsuccessful. " + err);
    }
  }

}


