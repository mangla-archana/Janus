import type { Actable } from "./Actable";

export interface ActionConstructor {
    new (...args: any[]): Actable;
}