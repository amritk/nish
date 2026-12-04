// WP67: a class that implements `Error` in another module is an error type
// in this one, though this module never imports it by name: `Failure.from`
// takes it as its cause and `r.context` wraps it.
import { DbCode, lookup } from "./db";

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
};

const fetch = (key: string): Result<i32, Failure> => lookup(key).context("lookup failed");

export const main = (): i32 => {
  const r = lookup("");
  if (!r.ok) {
    console.log(chain(Failure.from(r.error, DbCode.Query, "query failed")));
  }
  const f = fetch("");
  if (!f.ok) {
    console.log(chain(f.error));
  }
  const g = fetch("abc");
  if (g.ok) {
    console.log(`${g.value}`);
  }
  return 0;
};
