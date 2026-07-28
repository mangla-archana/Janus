
import sql from "mssql";
import { getPool } from "../db/pool";

export async function GetNextSequence(key: string) {
  try {
    const db = getPool();
    const request = (await db).request();
    request.input("keyType", sql.Char, key);
    request.output("key", sql.Int);

    const result = await request.execute("spGetNextSequence");
    return result.output.key;
  } catch (err: any) {
    throw new Error(`Database Error: ${err.message}`);
  }
}
