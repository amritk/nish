// The fill lives in `key.ts`; `strict` keeps the harness from passing
// `--allow-panics`, so the package builds under the no-panic default.
import { key } from "./key";

export const main = (): i32 => {
  const bytes = new Array<u8>(32);
  const k = key(bytes);
  if (!k.ok) {
    console.log(k.error);
    return 1;
  }
  console.log(k.value === bytes);
  console.log(`filled ${k.value.length}`);
  return 0;
};
