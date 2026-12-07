// `console.error`, the newline-free writes, and `readFileSync` against
// Node: the runner compares stdout and stderr separately, so the interleaving
// of the two streams is what this pins.
export const main = (): number => {
  write("one");
  write(" two");
  write("\n");
  console.log("log line");
  console.error("error line");
  writeError("err ");
  writeError("no newline\n");
  const missing = readFileSync("./tests/differential/corpus/does-not-exist");
  console.log(`missing: ${missing.isErr()}`);
  const here = readFileSync("./tests/differential/corpus/io_streams.ts");
  if (here.isErr()) {
    console.log("unexpectedly missing");
  } else {
    console.log(`self: ${here.value.startsWith("// `console.error`")}`);
  }
  return 0;
};
