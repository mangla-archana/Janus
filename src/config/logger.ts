import winston from "winston";
import path from "path";
import fs from "fs";
import { AppConfig } from "./config";

/* Ensure log directory exists */
if (!fs.existsSync(AppConfig.log.logdir)) {
  fs.mkdirSync(AppConfig.log.logdir, { recursive: true });
}

/* Format to include file:line */
const addCallerLocation = winston.format((info) => {
  const stack = new Error().stack?.split("\n");
  if (!stack) return info;

  const callerLine = stack.find(
    (line) =>
      !line.includes("node_modules") &&
      !line.includes("logger.ts") &&
      (line.includes(".ts") || line.includes(".js"))
  );

  if (!callerLine) return info;

  const match = callerLine.match(/(?:at\s+.*\()?(.+[/\\])?([^/\\]+\.ts|\.js):(\d+):(\d+)\)?$/);

  if (!match) return info;

  const file = match[2];
  const line = match[3];

  if (file && line) {
    info.location = `${file}:${line}`;
  }

  return info;
});

/* Log format */
const logFormat = winston.format.printf(({ timestamp, level, message, stack, location }) => {
  const loc = location ? `[${location}] ` : "";
  const logMsg = stack ? `${message}\n${stack}` : message;
  return `[${timestamp}] [${level.toUpperCase()}] ${loc}${logMsg}`;
});

/* Logger instance */
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    addCallerLocation(),
    winston.format.timestamp({ format: () => new Date().toLocaleString() }),
    winston.format.errors({ stack: true }),
    logFormat
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        addCallerLocation(),
        winston.format.colorize(),
        logFormat
      ),
    }),
    new winston.transports.File({
      filename: path.join(AppConfig.log.logdir, AppConfig.log.logfile),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});




export default logger;

