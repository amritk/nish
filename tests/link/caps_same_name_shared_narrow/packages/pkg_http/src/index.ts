// Dials through the shared module, which spells the address.
import { dial } from "../../shared/src/index";

export const fetchText = (port: i32): i32 => dial(port);
