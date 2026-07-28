import type { MimeFormat } from "./MimeFormat";

export interface Actable {
  act(): void;

  distribute(): void;
  render(): void;
  emailContent(): void;
  printContent(): void;
  saveContent(): void;
  storeContent(): void;
  getLogReference(): void;
  setContent(content: any, contentFileName: string, contentFileType?: MimeFormat): void;
  getContent(): any;
}
