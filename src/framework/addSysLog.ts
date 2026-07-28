import sql from "mssql";
import { getPool } from "../db/pool";
import { GetNextSequence } from "../utils/GetNextSequence";
import { ConvertToLocal } from "../utils/datetime";
import logger from "../config/logger";

export async function addSysLog(syslog: any): Promise<void> {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool); 

  try {
    await transaction.begin();

    // Generate logId sequence
    const iSeq = await GetNextSequence("log");

    const request = transaction.request();

    // Dynamically map syslog fields to SQL inputs
    for (const [key, value] of Object.entries(syslog)) {
      if (key === "applicationID" && typeof value === "string") {
        request.input(key, value.substring(0, 50)); // truncate if > 50 chars
      } else {
        request.input(key, value ?? null);
      }
    }

    // Add logId and createDate
    request.input("logId", iSeq);

    const datetimenow = new Date();
    const local = await ConvertToLocal(datetimenow);
    request.input("createDate", local);
    
    // Build column list dynamically
    const columns = ["logId", "createDate", ...Object.keys(syslog)];
    const values = columns.map((col) => `@${col}`);

    await request.query(`
      INSERT INTO SysLog (${columns.join(", ")})
      VALUES (${values.join(", ")})
    `);

    await transaction.commit();

    
  } catch (err) {
    try {
      await transaction.rollback();
    } catch (rollbackErr) {
      logger.error("Rollback failed:", rollbackErr);
    }

    logger.error("Error in addSysLog:", err);

    if (err instanceof Error) {
      // Send Email if failed to create a syslog
    }

    // Send Email if failed to create a syslog
  }
}
