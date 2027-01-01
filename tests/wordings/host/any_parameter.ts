// The host module of an NL2661 case: `any` does not cross.
import type { i32 } from "nish"
export const size = (v: any): i32 => v === null ? 0 : 1;
