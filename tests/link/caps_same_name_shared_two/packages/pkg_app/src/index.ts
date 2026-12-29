// Granted `net`: dials through the shared module.
import { dial } from "../../shared/src/index";

export const fetchPage = (port: i32): i32 => dial(port);
