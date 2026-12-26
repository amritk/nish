// WP99 S8: a builtin import and a C variable of one name clash.
import { cErrno } from "nish:unsafe";

declare const cErrno: i32;

export const main = (): i32 => cErrno;
