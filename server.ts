import https from "https";
import { readFile } from "fs/promises";
import type { RequestListener } from "http";
import { app, initApp } from "./index";
import logger from "./src/config/logger";

const port = Number(process.env.PORT_NO);
const keyPath: string = process.env.SSL_KEY || "";
const certPath: string = process.env.SSL_CERT || "";
const chainFilePath: string = process.env.SSL_CERT_CHAIN_FILE || "";

if (!port || Number.isNaN(port)) {
  throw new Error("PORT_NO must be set to a valid number");
}

if (!keyPath || !certPath) {
  throw new Error("SSL_KEY and SSL_CERT must be set");
}

if (!chainFilePath) {
  throw new Error("SSL_CERT_CHAIN_FILE must be set");
}

async function loadFileBuffer(path: string): Promise<Buffer> {
  try {
    return await readFile(path);
  } catch {
    throw new Error(`TLS file not found or unreadable: ${path}`);
  }
}

async function loadFileText(path: string): Promise<string> {
  const buf = await loadFileBuffer(path);
  return buf.toString("utf8");
}

async function bootstrap() {
  const [key, cert, chain] = await Promise.all([
    loadFileBuffer(keyPath),  
    loadFileText(certPath),  
    loadFileText(chainFilePath),
  ]);

  await initApp();
  
  const fullChainCert = `${cert.trim()}\n${chain.trim()}\n`;
 
  const server = https.createServer(
    {
      key,
      cert: fullChainCert,
    },
    // Express/Koa handlers are valid Node request listeners
    app as unknown as RequestListener
  );

  server.listen(port, () => {
    logger.info(`Server is running on port ${port} (https, Node.js)`);
  });

  server.on("error", (err) => {
    logger.error("HTTPS server error", err);
    process.exit(1);
  });
}

bootstrap().catch((err) => {
  logger.error("Server startup failed", err);
  process.exit(1);
});