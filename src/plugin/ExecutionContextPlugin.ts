import type { Request, Response, NextFunction, RequestHandler } from "express";
import { ExecutionContext } from "../framework/ExecutionContext";

declare module "express-serve-static-core" {
  interface Request {
    executionContext?: ExecutionContext;
  }
}

export function executionContextMiddleware(): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const execCtx = new ExecutionContext({ req });
      req.executionContext = execCtx;
    } catch {
      req.executionContext = undefined;
    }
    next();
  };
}