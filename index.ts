import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import logger from "./src/config/logger";
import { ActionManager } from "./src/framework/ActionManager";
import { ActionHandler } from "./src/framework/ActionHandler";
import { getPool } from "./src/db/pool";
import { Router } from "express";
import cookieParser from "cookie-parser";

export const app = express();
export const router = Router();

app.use(cors());
app.use(cookieParser(process.env.COOKIE_SECRET));

app.use(express.json({ limit: '110mb' }));
app.use(express.urlencoded({ limit: '110mb', extended: true }));

app.get("/ping", (_req: Request, res: Response) => {
  res.json({ status: "OK" });
});

app.get("/doweb", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const handler = new ActionHandler(req, res);
    await handler.doweb(); // handler handles writing the response
  } catch (err) {
    next(err);
  }
});

app.post("/doweb", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const handler = new ActionHandler(req, res);
    await handler.doweb(); 
  } catch (err) {
    next(err);
  }
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const headers: Record<string, any> = {
      "X-Compass": "F",
      "X-CompassCode": 3005,
      "X-CompassMsg":  err.message,
      "Access-Control-Expose-Headers": "X-Compass,X-CompassMsg, X-CompassCode",
    };

  logger.error("Unhandled error", err);
  const status = typeof err?.status === "number" ? err.status : 500;
  res.status(status).set(headers);
  res.status(status).json({
    error: true,
    message: err?.message ?? "Internal Server Error",
  });
});

export async function initApp() {
  logger.info(`Server starting on port ${process.env["PORT_NO"]}`);
  ActionManager.getInstance();
  await getPool();
}