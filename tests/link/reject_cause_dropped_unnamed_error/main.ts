// WP67 S6 (NL2851): the guard holds of an error class from another module in
// a module whose text never names the error interface, and so is given no
// import of it: `r.error` is `store.ts`'s class, and returning its bare
// `status` drops the message and chain it carries.
import { openStore } from "./store";

const load = (ok: boolean): Result<i32, i32> => {
  const r = openStore(ok);
  if (r.isErr()) {
    return Err(r.error.status);
  }
  return Ok(r.value);
};

export const main = (): i32 => {
  const loaded = load(true);
  return loaded.ok ? loaded.value : 0;
};
