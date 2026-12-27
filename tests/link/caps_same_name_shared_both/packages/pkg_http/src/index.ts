// Granted nothing, and dials through the shared module too.
import { dial } from "../../shared/src/index";

export const fetchText = (port: i32): i32 => dial(port);
