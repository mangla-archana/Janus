import { ActionBase } from "../../framework/ActionBase";
import sql from "mssql";

import axios from "axios";
import { getPool } from "../../db/pool";
import { ArcToCompassSchema } from "../../schemas/filetask.schema";

export default class OpenTasksGet extends ActionBase {
  override async act(): Promise<void> {
    try {
      const status = this.pRequest.getParameter("Status");
      const taskName = this.pRequest.getParameter("TaskName");
      const queueName = this.pRequest.getParameter("QueueName");

      const param = {
        UserName: this.pRequest.UID,
        AssignedTo: "",
        Status: status ? status.split(",") : [],
        Category: queueName || "",
        Topic: taskName || "",
        Posted: "false",
      };

      // Fetch data from the ARC API
      const arcData = await fetchOpenTasksFromAPI(param);

      // Interact with the database
      const jsonInput = JSON.stringify(arcData);
      const result = await fetchTasksFromDatabase(jsonInput);
      
      // Process the result and send response
      const dataset = {
        data: {
          filetask: ArcToCompassSchema.parse(result.recordset),
        },
      };

      this.setContent(dataset);
      this.pResponse.success(
        "2000",
        result.recordset.length + " Open Task(s) were returned."
      );
    } catch (err) {
      this.pResponse.fault("3005", "GetOpentask Failed: " + err);
    }
  }
}

async function fetchOpenTasksFromAPI(param: object): Promise<any> {
  const ARC_API = process.env["ARCGetOpenTasks"] || "";
  try {
    const response = await axios.post(ARC_API, param);
    return response.data;
  } catch (err: any) {
    throw new Error(`Failed to fetch data from ARC API. ${err.message}`);
  }
}

// Fetch data from the database
async function fetchTasksFromDatabase(jsonData: string): Promise<any> {
  try {
    //console.log('jsondata', jsonData)
    const db = getPool();

    const request = (await db).request();
    request.input("jsonData", sql.VarChar(sql.MAX), jsonData);
    request.output("rowCount", sql.Int);
    request.output("errorMsg", sql.VarChar(200));

    const result = await request.execute("spGetFileTaskDetail");
    return result;
  } catch (err: any) {
    throw new Error(`Database Error: ${err.message}`);
  }
}
