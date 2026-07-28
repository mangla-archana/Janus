export interface IRequest {
  UID: string;
  Name: string;
  Role: string;
  Email: string;
  ActionID: string;
  FieldList: string;
  ClientID: string;

  getParameter(pName: string): string | undefined;
  getBodyContent(): string | undefined;
}
