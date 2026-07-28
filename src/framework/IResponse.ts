export interface IResponse {
  fault(pCode: string, pMessage: string): void;
  success(pCode: string, pMessage: string): void;
  isFault(): boolean;
  // setContent(data:any): void;
  // getContent(): string;
  getStatus(): Array<any>;
}
