// Names one function of the shared module, which uses nothing.
import { pick } from "../../shared/src/index";

export const size = (n: i32): i32 => pick(n);
