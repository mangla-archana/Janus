import type { MimeFormat } from "./MimeFormat";

export const MimeType: Record<MimeFormat, string> = {
  text: "text/plain",
  json: "text/json",
  formdata: "multipart/form-data",
  urlencoded: "application/x-www-form-urlencoded",
  arrayBuffer: "application/octet-stream",
  multipart: "multipart/form-data",
  txt: "text/plain",
  xml: "text/xml",
  png: "text/png",
  jpeg: "text/jpeg",
  bmp: "text/bmp",
  ico: "image/x-icon",
  htm: "text/html",
  html: "text/html",
  pdf: "application/pdf",
  csv: "text/csv",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  zip: "application/zip",
  rar: "application/x-rar-compressed",
};
