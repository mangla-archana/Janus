import type { Request, Response as ExpressResponse } from "express";
import { RequestWeb } from "./RequestWeb";
import type { IRequest } from "./IRequest";
import type { IResponse } from "./IResponse";
import { ResponseBase } from "./ResponseBase";
import { ActionManager } from "./ActionManager";
import type { Actable } from "./Actable";
import { AppError } from "./../constants/error-message";
import type { AuthResult } from "./AuthResult";
import { authenticate } from "./auth";
import { addSysLog } from "./addSysLog";
import { GetActionInfo } from "./../utils/getActionInfo";

import os from "os";
import zlib from "zlib";

import type { sysaction } from "./../models/sysaction";
import type { sysuser } from "./../models/sysuser";
import { GetUserInfo } from "./../utils/getUserInfo";
import type { MimeFormat } from "./MimeFormat";
import { MimeType } from "./MimeType";
import logger from "../config/logger";

export class ActionHandler {
  private req: Request;
  private res: ExpressResponse;
  private cookie: Map<string, string> = new Map();

  private canExec: Boolean = false;
  private iFaultCode: string = "";
  private iFaultMessage: string = "";
  private iSuccessCode: string = "";
  private iSuccessMessage: string = "";
  private lSuccess: Boolean = false;
  private suppliedFormat!: string;
  private suppliedUID!: string;
  private suppliedPassword!: string;
  private suppliedActionID!: string;
  private suppliedClientID!: string;
  private suppliedSessionID!: string;
  private suppliedIPAddress!: string;
  private suppliedQueryString: Map<string, any> = new Map();
  private suppliedFieldList!: string;
  private suppliedActionType!: string;
  private suppliedNotifyReq!: string;
  private suppliedBooleanDest!: string;
  private suppliedEmailAddrList!: string;
  private suppliedPrinterAddr!: string;
  private suppliedSaveDir!: string;
  private suppliedStorageRoot!: string;
  private suppliedOutputFormat!: string;
  private suppliedDistType!: string;
  private suppliedDataFile!: string;
  private doDebug!: boolean;
  private progExec!: string;

  private pRequest!: IRequest;
  private pResponse!: IResponse;
  private iActionHandler!: Actable;
  private authResult!: AuthResult;

  private sysAction!: sysaction;
  private sysUser!: sysuser;

  private PROCESS_START!: bigint;
  private PROCESS_END!: bigint;

  private defaultFormat: MimeFormat = "json";
  private content!: any;
  private contentFileName: string = "";
  private contentFileType: string = MimeType[this.defaultFormat];
 
  private systemParameter: Array<string> = [
    "I1",
    "I3",
    "I4",
    "I5",
    "I6",
    "I7",
    "I8",
    "I8A",
    "I8B",
    "I9",
    "I9E",
    "I9P",
    "I9S",
    "I9F",
    "I10",
  ];

  constructor(req: Request, res: ExpressResponse) {
    this.req = req;
    this.res = res;
  }

  async doweb(): Promise<void> {
    try {
      this.PROCESS_START = process.hrtime.bigint();

      this.suppliedQueryString = new Map(
        Object.entries(this.req.query).map(([key, value]) => [
          key.toLowerCase(),
          value,
        ])
      );

      const signed = (this.req as any).signedCookies ?? {};
       const plain = (this.req as any).cookies ?? {};
       const source =
         signed && Object.keys(signed).length > 0 ? signed : plain;
       this.cookie = new Map(
         Object.entries(source).map(([k, v]) => [k.toLowerCase(), String(v)])
       );

      this.canExec = await this.init();

      if (this.canExec) {
        if (this.suppliedActionType === "Q") {
          this.lSuccess = this.queue();
        } else if (this.suppliedActionType === "A") {
          this.lSuccess = this.asyncRun();
        } else {
          this.lSuccess = await this.act();
          if (this.lSuccess) {
            this.lSuccess = this.render();
          }
        }
      }

      this.lSuccess = this.distribute();
    } catch (err: any) {
      this.iFaultCode = "3005";
      this.iFaultMessage = "Error from doweb:" + (err?.message ?? String(err));
    } finally {
      await this.log();
      await this.writeToClient();
    }
  }

  private async init() {
    try {
      const authHeader = this.req.get("authorization") || null;
      this.authResult = await authenticate(authHeader);

      this.suppliedFormat = this.getQuery("I0");
      this.suppliedUID = this.getQuery("I1");
      this.suppliedActionID = this.getQuery("I3");
      this.suppliedClientID = this.getQuery("I4");
      
      this.suppliedSessionID = this.getQuery("I5");
      this.doDebug = Boolean(this.getQuery("I6") || false);
      this.suppliedFieldList = this.getQuery("I7") || "";
      this.suppliedActionType = this.getQuery("I8") || ""; /* 'Q' or ''       */
      this.suppliedNotifyReq = this.getQuery("I8a") || "";
      this.suppliedDistType = this.getQuery("I8b"); /* '(B)oth or '' (B)oth means return the response back to client along with distribution */
      this.suppliedBooleanDest = this.getQuery("I9");
      this.suppliedEmailAddrList = this.getQuery("I9e"); /* Email address   */
      this.suppliedPrinterAddr = this.getQuery("I9p"); /* printer address */
      this.suppliedStorageRoot = this.getQuery("I9s"); /* Storage (non-blank = true) */
      this.suppliedSaveDir = this.getQuery("I9f"); /* Save-to directory      */
      this.suppliedOutputFormat = this.getQuery("I10");

      if (this.suppliedFormat == "" || this.suppliedFormat == "?") {
        this.suppliedFormat = this.getCookie("I0");
      }
      if (this.suppliedFormat == "" || this.suppliedFormat == "?") {
        this.suppliedFormat = "JSON";
      }

      if (this.suppliedUID == "" || this.suppliedUID == "?") {
        this.suppliedUID = this.getCookie("I1");
      }

      if (this.suppliedActionID == "" || this.suppliedActionID == "?") {
        this.suppliedActionID = this.getCookie("I3");
      }
      if (this.suppliedClientID == "" || this.suppliedClientID == "?") {
        this.suppliedClientID = this.getCookie("I4");
      }

      if (this.suppliedSessionID == "" || this.suppliedSessionID == "?") {
        this.suppliedSessionID = this.getCookie("I5");
      }

      if (this.suppliedFieldList == "" || this.suppliedFieldList == "?") {
        this.suppliedFieldList = this.getCookie("I7");
      }

      this.suppliedIPAddress = await this.getIPAddress();

      this.sysAction = await GetActionInfo(this.suppliedActionID);
      this.sysUser = await GetUserInfo(this.suppliedUID);

      if (!this.authResult.isValid) {
        this.iFaultCode = "3005";
        this.iFaultMessage = this.authResult.error || "Invalid Bearer Token.";
      } else if (
        this.authResult.isValid &&
        !(
          this.authResult.payload?.split("|")[0]?.toLowerCase() ===
          this.suppliedActionID
            .slice(0, this.suppliedActionID.length - 3)
            .toLowerCase()
        )
      ) {
        this.iFaultCode = "3005";
        this.iFaultMessage = "Action ID is not match with Token";
      } else if (
        this.authResult.isValid &&
        !(
          this.authResult.payload?.split("|")[1]?.toLowerCase() ===
          this.suppliedUID.toLowerCase()
        )
      ) {
        this.iFaultCode = "3005";
        this.iFaultMessage = "User ID is not match with Token";
      } else if (!this.sysAction) {
        this.iFaultCode = "1000";
        this.iFaultMessage = this.suppliedActionID + ":InvalidAction";
      } else if (this.sysAction && !this.sysAction.isActive) {
        this.iFaultCode = "1002";
        this.iFaultMessage = this.suppliedActionID + ":InactiveAction";
      } else if (
        this.suppliedActionType === "Q" &&
        !this.sysAction.isQueueable
      ) {
        this.iFaultCode = "1008";
        this.iFaultMessage = this.suppliedActionID + ":NotQueueable";
      } else if (this.sysUser.uid === "" && !this.sysAction.isAnonymous) {
        this.iFaultCode = "3001";
        this.iFaultMessage = this.suppliedUID + ":InvalidUser";
      } else if (this.suppliedUID === "" && !this.sysAction.isAnonymous) {
        this.iFaultCode = "1004";
        this.iFaultMessage = "AnonymousDenied";
      } else if (this.sysAction.isSecure) {
        if (!this.CanDo(this.sysAction.addrs, this.suppliedIPAddress)) {
          this.iFaultCode = "1006";
          this.iFaultMessage = this.suppliedIPAddress + ":AddressDenined";
        } else if (!this.sysUser.isActive) {
          this.iFaultCode = "1004";
          this.iFaultMessage = this.suppliedUID + ":InactiveUser";
        } else {
          let isSuccess = this.sysUser.role
            .toLowerCase()
            .includes("Administrator".toLowerCase());
          if (!isSuccess) {
            const userRole = this.sysUser.role
              .split(",")
              .map((role) => role.trim());
            isSuccess = userRole.some((userRoleEntry) => {
              return this.CanDo(this.sysUser.role, userRoleEntry);
            });
          }

          if (
            !isSuccess &&
            !this.CanDo(this.sysAction.userids, this.suppliedUID)
          ) {
            this.iFaultCode = "1005";
            this.iFaultMessage = "PermissionDenied";
          } else {
            this.canExec = true;
          }
        }
      } else {
        this.canExec = true;
      }

      const actionManager = ActionManager.getInstance();
      const actionClass = actionManager.getActionClass(this.suppliedActionID);
      if (!actionClass) {
        throw new Error(
          AppError.Action.ACTION_NOT_FOUND(this.suppliedActionID)
        );
      }

      this.progExec = actionClass.name;

      if (this.canExec) {
        const querystring: Map<string, any> = new Map(
          Array.from(this.suppliedQueryString.entries()).filter(
            ([key]) => !this.systemParameter.includes(key.toUpperCase())
          )
        );

        const input = {
          suppliedUID: this.suppliedUID,
          userName: "",
          userEmail: "",
          suppliedActionID: this.suppliedActionID,
          suppliedQueryString: querystring,
          suppliedFieldList: this.suppliedFieldList,
          suppliedClientID: this.suppliedClientID,
          suppliedBody: (this.req as any)?.body || "",
        };

        this.pRequest = new RequestWeb(input);
        this.pResponse = new ResponseBase();
        this.iActionHandler = new actionClass(this.pRequest, this.pResponse);
      }
    } catch (err: any) {
      this.iFaultCode = "3005";
      this.iFaultMessage = "Error from Init: " + (err?.message || String(err));
      this.canExec = false;
      return this.canExec;
    }

    return this.canExec;
  }

  private render() {
    return true;
  }

  private async act() {
    await this.iActionHandler.act();
    return true;
  }

  private asyncRun() {
    return true;
  }
  private distribute() {
    return true;
  }

  private queue() {
    return true;
  }

  private async log() {
    try {
      if (this.pResponse && this.pResponse.isFault()) {
        [this.iFaultCode, this.iFaultMessage] = this.pResponse.getStatus();
      }

      if (this.pResponse && !this.pResponse.isFault()) {
        [this.iSuccessCode, this.iSuccessMessage] = this.pResponse.getStatus();
      }

      if (this.iActionHandler) {
        [this.content, this.contentFileName, this.contentFileType] =
          this.iActionHandler.getContent();
      }

      const excludeKeys = ["I0", "I1", "I3"];
      const querystring = Array.from(this.suppliedQueryString.entries())
        .filter(([key]) => !excludeKeys.includes(key.toUpperCase()))
        .map(([key, value]) => `${key}=${value}`)
        .join("&");

      this.PROCESS_END = process.hrtime.bigint();

      const log = {
        action: this.suppliedActionID,
        uid: this.suppliedUID,
        addr: this.suppliedIPAddress,
        role: this.sysUser?.role,
        progexec: this.progExec || "",
        duration: Number((this.PROCESS_END - this.PROCESS_START) / 1_000_000n),
        iserror: !(this.iFaultCode === ""),
        msg: this.iFaultMessage,
        faultCode: this.iFaultCode,
        refType: "",
        refNum: "",
        sysMsg: "",
        applicationID: this.suppliedClientID,
        requestContent: "",
        queryString: querystring,
        mimeType: this.contentFileType,
      };
      await addSysLog(log);
    } catch (err: any) {
      logger.error("Error Occured on executing log: " + (err?.message ?? err));
    }

    return true;
  }

  private getQuery(key: string): string {
    const k = key.toLowerCase();
    return this.suppliedQueryString.has(k)
      ? String(this.suppliedQueryString.get(k))
      : "";
  }
  
  private getCookie(key: string): string {
    const k = key.toLowerCase();
    return this.cookie.get(k) ?? "";
  }

  private async getIPAddress(): Promise<string> {
    const networkInterfaces = os.networkInterfaces();
    let IPAddr = "";

    for (const interfaceName in networkInterfaces) {
      const interfaces = networkInterfaces[interfaceName];
      if (!interfaces) continue;

      for (const iface of interfaces) {
        if ((iface as any).internal || (iface as any).family !== "IPv4") continue;
        IPAddr = (iface as any).address;
      }
    }

    return IPAddr;
  }

  private async writeToClient() {
    this.lSuccess = this.iFaultCode === "";

    const acceptsGzip =
      (this.req.get("accept-encoding") || "").toLowerCase().includes("gzip");

    const headers: Record<string, any> = {
      "X-Compass": this.lSuccess ? "S" : "F",
      "X-CompassCode": this.lSuccess ? this.iSuccessCode : this.iFaultCode,
      "X-CompassMsg": this.lSuccess ? this.iSuccessMessage : this.iFaultMessage,
      "Access-Control-Expose-Headers": "X-Compass,X-CompassMsg, X-CompassCode",
    };
    
    if (this.contentFileName) {
      headers["Content-Disposition"] = `attachment; filename=${this.contentFileName}`;
    }
    const sendOk = (payload: any) => {
      this.res.set(headers).setHeader("Content-Type", this.contentFileType);
      this.res.status(200).end(payload);
    };
    
    const sendUnsupported = () => {
      this.res
        .status(415)
        .set(headers)
        .send("Unsupported Media Type");
    };

    const maybeGzip = (data: any) => {
      if (!data || !acceptsGzip) return { data, gzipped: false };
      try {
        const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
        const gz = zlib.gzipSync(buf);        
        return { data: gz, gzipped: true };
      } catch (e) {
        logger.warn("gzip failed; sending uncompressed: " + (e as any)?.message);
        return { data, gzipped: false };
      }
    };
   
    switch (this.contentFileType) {
      case MimeType["json"]:
      case MimeType["text"]:
      case MimeType["txt"]: {
        const { data, gzipped } = maybeGzip(this.content);
        if (gzipped) {
          headers["Content-Encoding"] = "gzip";
          headers["Vary"] = "Accept-Encoding";
        }
        return sendOk(data);
      }

      case MimeType["pdf"]:
      case MimeType["png"]:
      case MimeType["jpeg"]:
      case MimeType["bmp"]:
      case MimeType["zip"]:
      case MimeType["rar"]:
      case MimeType["docx"]:
      case MimeType["xlsx"]:
      case MimeType["csv"]:
      case MimeType["html"]:
      case MimeType["htm"]: {
        return sendOk(this.content);
      }

      default:
        logger.error(`Unhandled content type: ${this.contentFileType}`);
        return sendUnsupported();
    }
    
  }

  private CanDo(patternList: string, entry: string): boolean {
    if (!patternList || !entry) return false;

    // Split patterns and iterate
    const patterns = patternList
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    for (const pattern of patterns) {
      let isNegative = false;
      let effectivePattern = pattern;

      if (pattern.startsWith("!")) {
        isNegative = true;
        effectivePattern = pattern.substring(1);
      }

      const regexPattern = "^" + effectivePattern.replace(/\*/g, ".*") + "$";
      const regex = new RegExp(regexPattern, "i");

      if (regex.test(entry)) {
        // The first match determines the outcome
        return !isNegative;
      }
    }

    // If no pattern in the list matched
    return false;
  }
}