// The library tests/run.js's `interop-lib` section links with `--lib` and
// calls from host.c. `quad` answers; the others each end in a panic, one per
// path the runtime prints through: `panic`, a failed index, `expect`'s chain.
import { trimStart } from "nish/text";
import { twice } from "./twice";

export const quad = (n: number): number => twice(twice(n));

export const trimmed = (s: string): string => trimStart(s);

export const at = (xs: readonly number[], i: number): number => xs[i];

export const boom = (message: string): void => panic(message);

const load = (why: string): Result<number, string> => (why.length > 0 ? Err(why) : Ok(0));

export const expected = (why: string): number => load(why).expect("load");
