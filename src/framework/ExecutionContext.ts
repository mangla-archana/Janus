import type { ConnectionPool } from "mssql";
import { getPool } from "../db/pool";

import { ResponseBase } from "./ResponseBase";

import { RequestWeb } from "./RequestWeb";

export class ExecutionContext {
  request: RequestWeb;
  response: ResponseBase;
  constructor(ctx: any) {
    this.response = new ResponseBase();
    this.request = new RequestWeb(ctx);
  }

  public async getDBPool(): Promise<ConnectionPool> {
    return await getPool();
  }

  public getConfigValue(name: string): string {
    const value = process.env[name] || "";
    if (!value)
      throw new Error(`Missing the required environment variable: ${name}.`);
    return value;
  }
}
