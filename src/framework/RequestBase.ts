import type { IRequest } from "./IRequest";

export class RequestBase implements IRequest {
  private suppliedUID: string = "";
  private userName: string = "";
  private userEmail: string = "";
  private suppliedActionID: string = "";
  private suppliedQueryString: Map<string, any> = new Map();
  private suppliedFieldList: string = "";
  private suppliedClientID: string = "";
  private userRole: string = "";
  private suppliedBody: any = "";

  constructor(params: any) {
    this.suppliedUID = params.suppliedUID;

    this.suppliedActionID = params.suppliedActionID;
    this.suppliedQueryString = params.suppliedQueryString;
    this.suppliedFieldList = params.suppliedFieldList;

    this.userName = params.userName;
    this.userEmail = params.userEmail;
    this.userRole = params.userRole;
    this.suppliedBody = params.suppliedBody;
  }
  public getParameter(key: string): any | undefined {
    const k = key.toLowerCase();
    return this.suppliedQueryString.has(k)
      ? this.suppliedQueryString.get(k)
      : "";
  }

  public getBodyContent(): any | undefined{
    return this.suppliedBody;
  }

  public get UID(): string {
    return this.suppliedUID;
  }
  public get Name(): string {
    return this.userName;
  }
  public get Role(): string {
    return this.userRole;
  }
  public get Email(): string {
    return this.userEmail;
  }
  public get ActionID(): string {
    return this.suppliedActionID;
  }
  public get FieldList(): string {
    return this.suppliedFieldList;
  }
  public get ClientID(): string {
    return this.suppliedClientID;
  }
}
