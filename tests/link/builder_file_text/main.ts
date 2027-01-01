// A builder's text written to a file, by every form that takes it: a string
// of it, the builder itself, and each appended. The text holds non-ASCII
// characters, a NUL, scalars, a byte range and another builder's text, and is
// longer than one pipe buffer, so a count of characters or a stop at the NUL
// shows. `tests/run.js` runs this natively and under `runtime/nish.mjs` and
// compares the files byte for byte (#3842). No `appendBytes` range here cuts a
// character, which the two sides do not agree on.
import { builder } from "nish:string";

const PATH: string = "build/test/builder_file_text.txt";

const failed = (what: string, r: Result<void, i32>): boolean => {
  if (r.ok) {
    return false;
  }
  console.error(`${what}: ${r.error}`);
  return true;
};

const textOf = (path: string): string => {
  const r = readFileSync(path);
  return r.ok ? r.value : `unread: ${r.error}`;
};

export const main = (): i32 => {
  const out = builder();
  const tail = builder();
  // "é€😀" as its nine bytes, and the range below takes the first two whole.
  const bytes: u8[] = [0xc3, 0xa9, 0xe2, 0x82, 0xac, 0xf0, 0x9f, 0x98, 0x80];
  tail.append("tail: żółć 漢字\n");
  for (let i: i32 = 0; i < 4000; i++) {
    out.append("línea ");
    out.append(`${i} ${i % 3 === 0} ${toF64(i) / 8}`);
    out.append(" 😀\0");
    out.appendBytes(bytes, 0, 5);
    out.appendBuilder(tail);
  }
  if (failed("write of a string", writeFileSync(PATH, out.toString()))) {
    return 1;
  }
  const asString = textOf(PATH);
  if (failed("write of a builder", writeFileSync(PATH, out))) {
    return 1;
  }
  const asBuilder = textOf(PATH);
  console.log(`same file: ${asString === asBuilder}`);
  if (failed("append of a string", appendFileSync(PATH, tail.toString()))) {
    return 1;
  }
  if (failed("append of a builder", appendFileSync(PATH, tail))) {
    return 1;
  }
  const twice = `${asBuilder}${tail.toString()}${tail.toString()}`;
  // The writes leave the builder as it was, and an empty one writes nothing.
  tail.append("more");
  const empty = builder();
  if (failed("append of an empty builder", appendFileSync(PATH, empty))) {
    return 1;
  }
  console.log(`bytes: ${out.length} ${tail.length}`);
  console.log(`appended: ${textOf(PATH) === twice}`);
  // Errors are a positive errno: no such directory, and a directory itself.
  const gone = writeFileSync("build/test/no-such-dir/out.txt", out);
  const dir = appendFileSync("build/test", out);
  console.log(`errors: ${gone.ok ? 0 : gone.error} ${dir.ok ? 0 : dir.error}`);
  if (failed("write of an empty builder", writeFileSync("build/test/builder_file_empty.txt", empty))) {
    return 1;
  }
  console.log(`empty: ${textOf("build/test/builder_file_empty.txt") === ""}`);
  return 0;
};
