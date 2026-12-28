// A binary int array parameter whose window starts before its array panics
// rather than reading outside it.
// docs/security/postgres.md, panic sites.
import { PG_READY, PgConfig, PgConnection, pgLifecycle } from "nish/net/postgres";
import { secret, wipe } from "nish:secret";

/** One message of `type` whose body is `body`, each `|` a NUL. */
const frame = (out: u8[], type: string, body: string): void => {
  out.push(toU8(type.charCodeAt(0)));
  const n: i32 = toI32(body.length) + 4;
  out.push(toU8(n >> 24));
  out.push(toU8((n >> 16) & 255));
  out.push(toU8((n >> 8) & 255));
  out.push(toU8(n & 255));
  for (let i: i32 = 0; i < toI32(body.length); i++) {
    const c: i32 = toI32(body.charCodeAt(i));
    out.push(toU8(c === 124 ? 0 : c));
  }
};

/** A connection a trust server has made ready, with a Bind open. */
const bound = (): PgConnection => {
  const config = new PgConfig();
  config.user = "app";
  const lifecycle = pgLifecycle();
  if (!lifecycle.ok) {
    panic("the postgres lifecycle does not build");
  }
  const nonce: u8[] = new Array<u8>(18);
  const password = secret(new Array<u8>(2));
  const conn = new PgConnection(config, password, nonce, lifecycle.value);
  wipe(password);
  conn.sent(conn.outputEnd());
  const server: u8[] = [];
  frame(server, "R", "||||");
  frame(server, "S", "client_encoding|UTF8|");
  frame(server, "Z", "I");
  conn.receive(server, 0, toI32(server.length));
  if (conn.next() !== PG_READY || !conn.bindStart("")) {
    console.log("not ready");
  }
  return conn;
};

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-1];
  const conn = bound();
  console.log(`a parameter ${conn.paramText("x")}`);
  const values: i64[] = [toI64(1), toI64(2)];
  conn.paramInt4Array(values, hidden[0], toI32(1));
  console.log("not reached");
  return 0;
};
