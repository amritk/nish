// Hands out an instance of a class in a package beside this one.
import { Client } from "../../shared/src/index";

export const connect = (port: i32): Client => new Client(port);
