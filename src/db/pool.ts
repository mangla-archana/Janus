import sql from "mssql";
import { AppConfig } from "../config/config"; 

let pool: sql.ConnectionPool | null = null;
let poolPromise: Promise<sql.ConnectionPool> | null = null;

export async function getPool(): Promise<sql.ConnectionPool> {
  if (pool) return pool;

  if (!poolPromise) {
    poolPromise = (async () => {
      const p = new sql.ConnectionPool(AppConfig.mssql);
      p.on("error", () => {
        pool = null;
        poolPromise = null;
      });

      await p.connect();
      pool = p;
      return p;
    })();
  }

  return poolPromise;
}