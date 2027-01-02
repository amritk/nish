// The mode form of `writeFileSync` writes a string: a builder with a mode is
// not one of its overloads, so it is refused where the string goes.
import { builder } from "nish:string";

export const main = (): i32 => {
  const out = builder();
  out.append("secret");
  const w = writeFileSync("build/test/builder_file_reject_mode", out, 0o600);
  return w.ok ? 0 : 1;
};
