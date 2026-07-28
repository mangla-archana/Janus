import type { IResponse } from "./IResponse";

export class ResponseBase implements IResponse {
  private faultStatus: boolean = false;
  private code: string = "";
  private message: string = "";
  private content: string = "";

  isFault(): boolean {
    return this.faultStatus;
  }

  fault(code: string, message: string): void {
    this.faultStatus = true;
    this.code = code;
    this.message = message;
  }

  success(code: string, message: string): void {
    this.faultStatus = false;
    this.code = code;
    this.message = message;
  }

  // setContent(data: any): void {
  //   this.content = JSON.stringify(data);
  // }

  // getContent(): string {
  //   return this.content;
  // }

  getStatus(): Array<any> {
    return [this.code, this.message];
  }
}
