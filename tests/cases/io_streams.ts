// `console.error` and the newline-free `write` / `writeError` (WP14 B2), plus
// `readFileSync` (B3), whose `Err` is what lets a program report a missing
// file itself instead of exiting inside the read.
export const main = (): number => {
  write("no");
  write(" newline");
  write("\n");
  console.error("diagnostic");
  writeError("partial ");
  writeError("line\n");
  const missing = readFileSync("build/test/io_streams_absent.txt");
  console.log(`missing: ${missing.isErr()}`);
  if (writeFileSync("build/test/io_streams.txt", "present\n").isErr()) {
    return 1;
  }
  const text = readFileSync("build/test/io_streams.txt");
  if (text.isErr()) {
    panic("readFileSync lost a file it had just written");
  } else {
    console.log(`found ${text.value.length} bytes`);
  }
  return 0;
};
