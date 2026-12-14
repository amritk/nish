// WP34 N2: `readBytesSync` answers the file's bytes with no UTF-8 assumed:
// the fixture holds a zero byte, 0x7f, 0x80, 0xff, a newline and the invalid
// pair 0xc3 0x28, and every one comes back as it is on disk. A file that is not
// there is `Err(2)`, and a directory `Err(21)`. In f64 mode with a `main`, so
// the unmodified-Node run compares the output too; both run from the
// repository root.
export const main = (): i32 => {
  const read = readBytesSync("tests/cases/bytes_read.bin");
  if (read.isErr()) {
    console.log("missing");
    return 1;
  }
  const bytes = read.value;
  const parts: string[] = [];
  for (const b of bytes) {
    parts.push(`${b}`);
  }
  console.log(`${bytes.length}: ${parts.join(" ")}`);
  const gone = readBytesSync("tests/cases/bytes_read.missing");
  console.log(gone.isOk() ? "bytes" : `errno ${gone.error}`);
  const dir = readBytesSync("tests/cases");
  console.log(dir.isOk() ? "bytes" : `errno ${dir.error}`);
  return 0;
};
