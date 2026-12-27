// A module of the root package that is not the entry: its import warns too.
import { uncheckedGet } from "nish:unsafe";

export const last = (xs: i32[]): i32 => uncheckedGet(xs, toI32(xs.length) - 1);
