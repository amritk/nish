// Hands out the shared module's function without calling it.
import { dial } from "../../shared/src/index";

export const dialer = (): ((port: i32) => i32) => dial;
