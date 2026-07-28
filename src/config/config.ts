import { config as loadEnv } from "dotenv";

//load .env at the root
loadEnv();

function getEnv(name: string, defaultValue?: string): string {
  const value = process.env[name] || defaultValue;
  if (!value) throw new Error("Missing the required environment variable.");
  return value;
}

export const AppConfig = {
  mssql: {
    server: getEnv("MSSQL_SERVER"),
    database: getEnv("MSSQL_DATABASE"),
    user: getEnv("MSSQL_USER"),
    password: getEnv("MSSQL_PASSWORD"),
    options: {
      encrypt: false,
      trustServiceCertificate: false,
    },
    pool: {
      max: parseInt(getEnv("MAX_DBPOOL")),
      min: parseInt(getEnv("MIN_DBPOOL")),
      idleTimeoutMillis: parseInt(getEnv("DB_TIMEOUT")),
    },
  },
  crypto: {
    algo: getEnv("TOKEN_ENCRYPTION_ALGO"),
    privatekey: getEnv("TOKEN_KEY"),
  },
  log: {
    logdir: process.env.LOG_DIR || "./logs",
    logfile: process.env.LOG_FILE || "app.logs",
    errorlogfile: process.env.ERROR_LOG_FILE || "error.log",
    level: process.env.LOG_LEVEL || "info",
  },
  mail: {
    smtp: {
      smtphost: process.env.SMTP_HOST || '',
      smtpport: Number(process.env.SMTP_PORT) || 25,
      smtpsecure: process.env.SMTP_SECURE || false
    },
    alerts: {
      alertsfrom: process.env.ALERTS_FROM,
      alertsto: process.env.ALERTS_TO
    }
  },
} as const;
