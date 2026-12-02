// WP67 S2: `withContext`, `hasCode` and `findCause` under `--emit-ts`, in one
// generic body instantiated at two codes, so the one TypeScript copy answers
// for both: a `Failure<E>` cause is found by its enum's texts, a class cause
// by its `name`.
import type { i32 } from "nish/runtime"
import { type Error, type Failure, failureHasCode, failureWithContext, failureNew, failureWrap } from "./nish/failure.ts"
const AppCode = { Load: "LOAD" } as const;
type AppCode = (typeof AppCode)[keyof typeof AppCode];
const IoCode = { Missing: "ENOENT" } as const;
type IoCode = (typeof IoCode)[keyof typeof IoCode];

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string;
  readonly cause: Error | null;

  constructor(message: string, cause: Error | null) {
    this.message = message;
    this.cause = cause;
  }
}

const tagged = <K>(f: Failure<K>, code: string): string =>
  `${((h: unknown, c: string): boolean => typeof h === "object" && h !== null ? failureHasCode(h as Error, c) : false)(f, code)} ${failureWithContext(f, "user", "ann").context.length}`;

export const main = (): i32 => {
  const io = failureNew(IoCode.Missing, "no file", false, "tests/emit-ts/records/failure-queries.ts:23:14");
  const db = new DbError("query failed", io);
  const top = failureWithContext(failureWrap(db, AppCode.Load, "cannot load", false, "tests/emit-ts/records/failure-queries.ts:25:15"), "table", "users");
  console.log(tagged(top, "LOAD"));
  console.log(tagged(io, "LOAD"));
  const app: Failure<AppCode> | null = (<C>(h: unknown): C | null => { let l = typeof h === "object" ? h as Error | null : null; const seen: Error[] = []; while (l !== null && seen.length < 64) { if (seen.includes(l)) return null; if (l.name === "Failure" && (["LOAD"] as unknown[]).includes((l as unknown as { code: unknown }).code)) return l as unknown as C; seen.push(l); l = l.cause } return null })(top);
  const deep: Failure<IoCode> | null = (<C>(h: unknown): C | null => { let l = typeof h === "object" ? h as Error | null : null; const seen: Error[] = []; while (l !== null && seen.length < 64) { if (seen.includes(l)) return null; if (l.name === "Failure" && (["ENOENT"] as unknown[]).includes((l as unknown as { code: unknown }).code)) return l as unknown as C; seen.push(l); l = l.cause } return null })(top);
  const found: DbError | null = (<C>(h: unknown): C | null => { let l = typeof h === "object" ? h as Error | null : null; const seen: Error[] = []; while (l !== null && seen.length < 64) { if (seen.includes(l)) return null; if (l.name === "DbError") return l as unknown as C; seen.push(l); l = l.cause } return null })(top);
  console.log(app === null ? "none" : `${String(app.code)} ${app.message}`);
  console.log(deep === null ? "none" : `${String(deep.code)} ${deep.message}`);
  console.log(found === null ? "none" : found.message);
  return 0;
};
