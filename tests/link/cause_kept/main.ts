// WP67 S6: every way of keeping a narrowed failure passes the dropped-cause
// guard (NL2851): the error itself, `.context`, `.wrap`, `Failure.from`,
// `new Error(…, { cause })`, a class constructor given it as its cause,
// `withContext` on a kept failure, `new Error(r.error)` for a string error and
// `new Error(m, { cause: r.error })` for an enum one (an enum is no message),
// and an error that is not `r`'s.
import { AppCode, DbError, fail, parseCount, readCount, readCode } from "./lib"

const same = (ok: boolean): Result<i32, Error> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(r.error);
  }
  return Ok(r.value);
};

const viaNewError = (ok: boolean): Result<i32, Error> => {
  const r = readCount(ok);
  if (!r.ok) {
    return Err(new Error("cannot load", { cause: r.error }));
  }
  return Ok(r.value);
};

const viaClass = (ok: boolean): Result<i32, DbError> => {
  const r = readCount(ok);
  if (r.isOk()) {
    return Ok(r.value);
  } else {
    return Err(new DbError("query failed", r.error));
  }
};

const viaFrom = (ok: boolean): Result<i32, Failure<AppCode>> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Err(Failure.from(r.error, AppCode.Load, "cannot load"));
  }
  return Ok(r.value);
};

const viaWrap = (ok: boolean): Result<i32, Failure<AppCode>> => {
  const r = fail(ok);
  if (r.isErr()) {
    return Err(r.error.wrap(AppCode.Load, "cannot load").withContext("user", "42"));
  }
  return Ok(r.value);
};

const viaContext = (ok: boolean): Result<i32, Failure<AppCode>> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return r.context(AppCode.Load, "cannot load");
  }
  return Ok(r.value);
};

const viaText = (ok: boolean): Result<i32, Error> => {
  const r = parseCount(ok);
  if (r.isErr()) {
    return Err(new Error(r.error));
  }
  return Ok(r.value);
};

const viaEnum = (ok: boolean): Result<i32, Error> => {
  const r = readCode(ok);
  if (r.isErr()) {
    return Err(new Error("cannot load", { cause: r.error }));
  }
  return Ok(r.value);
};

const viaTernary = (r: Result<i32, Error>): Result<i32, Error> => (r.isOk() ? Ok(r.value * 2) : Err(r.error));

const unrelated = (ok: boolean): Result<i32, Error> => {
  const r = readCount(ok);
  if (r.isErr()) {
    return Ok(0);
  }
  return r.value > 0 ? Ok(r.value) : Err(new Error("negative"));
};

const depth = (e: Error): i32 => {
  let n = 1;
  let c = e.cause;
  while (c !== null) {
    n = n + 1;
    c = c.cause;
  }
  return n;
};

export const main = (): i32 => {
  const a = same(false);
  if (a.isErr()) {
    console.log(`${depth(a.error)}`);
  }
  const b = viaNewError(false);
  if (b.isErr()) {
    console.log(`${depth(b.error)}`);
  }
  const c = viaClass(false);
  if (c.isErr()) {
    console.log(`${depth(c.error)}`);
  }
  const d = viaFrom(false);
  if (d.isErr()) {
    console.log(`${depth(d.error)}`);
  }
  const e = viaWrap(false);
  if (e.isErr()) {
    console.log(`${depth(e.error)}`);
  }
  const f = viaContext(false);
  if (f.isErr()) {
    console.log(`${depth(f.error)}`);
  }
  const g = viaTernary(readCount(false));
  if (g.isErr()) {
    console.log(`${depth(g.error)}`);
  }
  const h = viaText(false);
  if (h.isErr()) {
    console.log(`${depth(h.error)} ${h.error.message}`);
  }
  const i = viaEnum(false);
  if (i.isErr()) {
    console.log(`${depth(i.error)} ${i.error.message}`);
  }
  console.log(`${unrelated(true).unwrapOr(0)}`);
  return 0;
};
