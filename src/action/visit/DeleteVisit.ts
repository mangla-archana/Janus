import { getPool } from "../../db/pool";
import { ActionBase } from "../../framework/ActionBase";
import  sql  from "mssql";

export default class DeleteVisit extends ActionBase {
  override async act(): Promise<void> {

    try {
      const VisitID = this.pRequest.getParameter("VisitID");
      const Uid = this.pRequest.UID;
      const ActionID = this.pRequest.ActionID;

      const db = await getPool();

      const request = (await db).request();
          request.input("visitID", sql.Int, VisitID);
          request.input("Uid", sql.VarChar(200), Uid);
          request.input("ActionID", sql.VarChar(200), ActionID);
          const result = await request.execute("spDeleteVisit");
      
      const message = result.recordset[0].Message;
      if (message === 'SUCCESS') {
            this.pResponse.success( "3005", "Visit delete was successful.");
       } 
    }catch (err) {
      this.pResponse.fault("3005", "Delete visit was unsuccessful. " + err);
    }


  }

}