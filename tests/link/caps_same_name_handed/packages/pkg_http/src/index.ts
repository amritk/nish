// Hands out the shared module's function without calling it.
import { measure } from "../../shared/src/index";

export const measurer = (): ((path: string) => i32) => measure;
