// WP67: `e.wrap` and `e.wrapPublic` in generic bodies: one whose cause is a
// `Failure<K>`, instantiated at each of two codes in both orders, and one whose
// code is a type parameter, at a string and at an enum. Each instantiation
// picks its own template from its own cause's type and checks its own code. A
// receiver whose type is a bare type parameter is refused, so every cause
// here is a `Failure` or a `string`.
import type { i32 } from "nish/runtime"
import { type Failure, type Error, failureWrap, failureNew } from "./nish/failure.ts"
const AppCode = { Load: "LOAD" } as const;
type AppCode = (typeof AppCode)[keyof typeof AppCode];
const IoCode = { Missing: "ENOENT" } as const;
type IoCode = (typeof IoCode)[keyof typeof IoCode];

const hidden = <K>(why: Failure<K>): Failure<AppCode> => failureWrap((why) as unknown as Error, AppCode.Load, "load failed", false, "tests/emit-ts/records/failure-generic-wrap.ts:10:58");
const hiddenToo = <K>(why: Failure<K>): Failure<AppCode> => failureWrap((why) as unknown as Error, AppCode.Load, "load failed", false, "tests/emit-ts/records/failure-generic-wrap.ts:11:61");
const told = <K>(why: Failure<K>): Failure<AppCode> => failureWrap((why) as unknown as Error, AppCode.Load, "load failed", true, "tests/emit-ts/records/failure-generic-wrap.ts:12:56");
const coded = <C>(why: string, code: C): Failure<C> => failureWrap((why) as unknown as Error, code, "coded", false, "tests/emit-ts/records/failure-generic-wrap.ts:13:56");
const codedToo = <C>(why: string, code: C): Failure<C> => failureWrap((why) as unknown as Error, code, "coded", true, "tests/emit-ts/records/failure-generic-wrap.ts:14:59");

const shown = <C>(f: Failure<C>): string => {
  const c = f.cause;
  const under = c === null ? "none" : c.message;
  return `${String(f.code)} ${f.message} <- ${under} ${f.public}`;
};

export const main = (): i32 => {
  const io = failureNew(IoCode.Missing, "no file", false, "tests/emit-ts/records/failure-generic-wrap.ts:23:14");
  const raw = failureNew("EOF", "short read", true, "tests/emit-ts/records/failure-generic-wrap.ts:24:15");
  // An enum-coded cause, then a string-coded one.
  console.log(shown(hidden(io)));
  console.log(shown(hidden(raw)));
  // A string-coded cause, then an enum-coded one.
  console.log(shown(hiddenToo(raw)));
  console.log(shown(hiddenToo(io)));
  console.log(shown(told(io)));
  console.log(shown(told(raw)));
  // A string code, then an enum code, and the other way round.
  // `shown` reads a code through `String`, which takes no `string`, so the
  // string-coded ones print their own.
  const a = coded("disk full", "RAW");
  console.log(`${a.code} ${a.message} ${a.public}`);
  console.log(shown(coded("disk full", AppCode.Load)));
  console.log(shown(codedToo("disk full", AppCode.Load)));
  const b = codedToo("disk full", "RAW");
  console.log(`${b.code} ${b.message} ${b.public}`);
  return 0;
};
