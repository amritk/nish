// readFileSync / writeFileSync / appendFileSync answer a `Result`: the value
// on success, a positive errno on failure, and the program goes on either
// way. The path is relative to the working directory (the test harness runs
// from the repository root).
export const main = (): number => {
  const path = "build/test/io_files.txt";
  if (writeFileSync(path, "hello\n").isErr()) {
    return 1;
  }
  if (appendFileSync(path, "world\n").isErr()) {
    return 1;
  }
  const text = readFileSync(path);
  if (text.isErr()) {
    return 1;
  }
  console.log(text.value.length);
  console.log(text.value);
  // A missing file is ENOENT (2).
  const missing = readFileSync("build/test/io_files-no-such-file.txt");
  console.log(missing.isErr() ? missing.error : -1);
  // A file no one may write, even root, is EACCES (13).
  const refused = writeFileSync("/sys/kernel/notes", "x");
  console.log(refused.isErr() ? refused.error : -1);
  const notAppended = appendFileSync("/sys/kernel/notes", "x");
  console.log(notAppended.isErr() ? notAppended.error : -1);
  return 0;
};
