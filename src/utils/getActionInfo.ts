import sql from "mssql";
import { getPool } from "../db/pool";

export async function GetActionInfo(actionID: string) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("action", sql.Char, actionID.slice(0, actionID.length - 3))
    .query("SELECT * FROM sysaction where sysaction.action = @action");

  return result.recordset[0];
}
