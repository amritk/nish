// Hands out an instance, and calls nothing on it.
import { Client } from "./client";

export const connect = (port: i32): Client => new Client(port);
