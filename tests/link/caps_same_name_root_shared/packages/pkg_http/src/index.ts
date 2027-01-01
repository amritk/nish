// Hands out an instance of a class of the root package.
import { Client } from "../../../client";

export const connect = (port: i32): Client => new Client(port);
