import type { Actable } from "./Actable";
import type { IResponse } from "./IResponse";
import type { IRequest } from "./IRequest";
import type { MimeFormat } from "./MimeFormat";
import { MimeType } from "./MimeType";

export abstract class ActionBase implements Actable {
  protected pRequest: IRequest;
  protected pResponse: IResponse;

  private readonly defaultFormat: MimeFormat = "json";

  private content!: string | Buffer | Uint8Array;

  private contentFileName: string = "";

  private contentFileType: string = MimeType[this.defaultFormat];

  constructor(pRequest: IRequest, pResponse: IResponse) {
    this.pRequest = pRequest;
    this.pResponse = pResponse;
  }

  public setContent(
    data: unknown,
    fileName: string = "",
    fileFormat: MimeFormat = this.defaultFormat
  ): void {
    if (!fileName) {
      this.content =
        typeof data === "string" ? data : JSON.stringify(data ?? null);
      this.contentFileName = "";
      this.contentFileType = MimeType["json"];
      return;
    }

    if (
      typeof data === "string" ||
      data instanceof Buffer ||
      data instanceof Uint8Array
    ) {
      this.content = data;
    } else {
      this.content = JSON.stringify(data ?? null);
    }

    this.contentFileName = fileName;
    this.contentFileType = MimeType[fileFormat || this.defaultFormat];

  }

  public getContent(): [string | Buffer | Uint8Array, string, string] {
    return [this.content, this.contentFileName, this.contentFileType];
  }

  public distribute(): void {
    throw new Error("distribute Method not implemented.");
  }

  public render(): void {
    throw new Error("render Method not implemented.");
  }

  public emailContent(): void {
    throw new Error("emailContent Method not implemented.");
  }

  public printContent(): void {
    throw new Error("printContent Method not implemented.");
  }

  public saveContent(): void {
    throw new Error("saveContent Method not implemented.");
  }

  public storeContent(): void {
    throw new Error("storeContent Method not implemented.");
  }

  public getLogReference(): void {
    throw new Error("getLogReference Method not implemented.");
  }

  public async act(): Promise<void> {
    throw new Error("act Method not implemented.");
  }
}