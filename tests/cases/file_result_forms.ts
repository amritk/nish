// The Result forms of the file builtins: `writeFileSync(path, bytes)`,
// `writeFileSync(path, data, mode)`, `readBytesSync(path)` and
// `createFileSync(path, data, mode)`. Each answers `Ok` or `Err(errno)` with a
// positive errno, on every target: every byte value goes out and comes back as
// it is (0x00 and 0x80 to 0xff included), a missing directory is `Err(2)` for
// each form, and `createFileSync` on a path that exists is `Err(17)` and leaves
// its bytes. `bytesOf` returns `readBytesSync`'s payload out of its scope, and
// the allocations after it must not reuse those bytes.
const DIR: string = "build/test";

const bytesOf = (path: string): u8[] => {
  const r = readBytesSync(path);
  if (!r.ok) {
    return [];
  }
  return r.value;
};

const errnoOf = (r: Result<void, i32>): i32 => (r.ok ? 0 : r.error);

export const main = (): number => {
  const all: u8[] = [];
  for (let i = 0; i < 256; i++) {
    all.push(toU8(i));
  }
  const bin = `${DIR}/file_result_forms.bin`;
  console.log(`bytes written: ${writeFileSync(bin, all).ok}`);
  const back = bytesOf(bin);
  const churn: string[] = [];
  for (let i = 0; i < 64; i++) {
    churn.push(`churn ${i} ${i * 7919}`);
  }
  let same = back.length === all.length;
  let high = 0;
  for (let i = 0; i < back.length; i++) {
    if (back[i] >= 0x80) {
      high++;
    }
    if (i < all.length && back[i] !== all[i]) {
      same = false;
    }
  }
  console.log(`bytes read: ${back.length} same ${same} from 0x80 ${high} churn ${churn.length}`);

  const mode = `${DIR}/file_result_forms.mode`;
  unlinkSync(mode).isOk();
  console.log(`mode written: ${writeFileSync(mode, "private", 0o600).ok}`);
  const text = readFileSync(mode);
  console.log(`mode read: ${text.ok ? text.value : "failed"}`);

  const lock = `${DIR}/file_result_forms.lock`;
  unlinkSync(lock).isOk();
  console.log(`created: ${createFileSync(lock, "first", 0o600).ok}`);
  console.log(`created again: ${errnoOf(createFileSync(lock, "second", 0o600))}`);
  const held = readFileSync(lock);
  console.log(`lock holds: ${held.ok ? held.value : "failed"}`);

  const missing = `${DIR}/file_result_forms_absent/x`;
  const read = readBytesSync(missing);
  console.log(`missing readBytesSync: ${read.ok ? 0 : read.error}`);
  console.log(`missing writeFileSync bytes: ${errnoOf(writeFileSync(missing, all))}`);
  console.log(`missing writeFileSync mode: ${errnoOf(writeFileSync(missing, "x", 0o600))}`);
  console.log(`missing createFileSync: ${errnoOf(createFileSync(missing, "x", 0o600))}`);
  return 0;
};
