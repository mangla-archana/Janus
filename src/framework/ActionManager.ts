/* 
reads config/actio-map.json files and manages those action
*/
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { AppError } from "../constants/error-message";
import { createRequire } from 'module';

import type { ActionConstructor } from "./ActionConstructor";
import logger from "../config/logger";
/**
 * Interface for contracts for all action classes
 * This will insure that new instance always extends ActionBase
 */
/**
 * Singelton class used across app instantiated on startup of server
 */
export class ActionManager {
  private static instance: ActionManager;
  private actionMap: Map<string, string> = new Map();

  private constructor() {
    this.loadMAppings();
  }

  public static getInstance(): ActionManager {
    if (!ActionManager.instance) ActionManager.instance = new ActionManager();
    return ActionManager.instance;
  }

  private loadMAppings(): void {
    try {
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const filePath = path.resolve(__dirname, "../config/action-map.json");
      if (!fs.existsSync(filePath))
        throw new Error(
          AppError.Generic.FILE_NOT_FOUND("actions-map.json", filePath)
        );

      const rawData = fs.readFileSync(filePath, "utf-8");
      const actionConfig = JSON.parse(rawData) as Record<string, string>;

      Object.entries(actionConfig).forEach(([key, relativePath]) => {
        const actionPath = path.resolve(__dirname, "..", relativePath);
        this.actionMap.set(key.toLowerCase(), actionPath);
      });
      logger.info(`Registered ${this.actionMap.size} actions`);
    } catch (err) {
      logger.error(`Failed registering actions with error ${err}`);
      process.exit(1);
    }
  }

  public getActionClass(name: string): ActionConstructor | null {
    const actionPath = this.actionMap.get(name.toLowerCase());

    if (!actionPath) {
      throw new Error(AppError.Action.ACTION_NOT_FOUND(name));
    }
    try {
      const require = createRequire(import.meta.url);
      const module = require(actionPath);
      const action: ActionConstructor = module.default;
      return action;
    } catch (err) {
      logger.error(AppError.Action.FAILED_LOAD_ACTION(name));
      return null;
    }
  }
}

function pathToFileUrlSafe(p: string): string {
  if (p.startsWith("file://")) return p;
  const url = new URL(`file://${path.resolve(p)}`);
  return url.toString();
}