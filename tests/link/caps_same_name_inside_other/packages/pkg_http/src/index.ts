// Hands out its own function without calling it.
import { dial } from "./impl";

export const dialer = (): ((port: i32) => i32) => dial;
