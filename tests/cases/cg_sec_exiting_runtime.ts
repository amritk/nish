// The runtime calls that can `_exit(1)` are not declared `willreturn`, and a
// caller of one is not inferred `willreturn` either: a concatenation exits
// when its result would pass 2^31 - 1 bytes (RT-2). The file calls answer a
// `Result` and exit on nothing, but are not `willreturn` either: `open()` can
// block on a FIFO with no writer. docs/security/codegen.md, CG-8.
const load = (path: string): Result<string, i32> => readFileSync(path);

const save = (path: string, text: string): Result<void, i32> => {
  writeFileSync(path, text).orReturn();
  return Ok();
};

const extend = (path: string, text: string): Result<void, i32> => {
  appendFileSync(path, text).orReturn();
  return Ok();
};

const glue = (a: string, b: string): string => a + b;

export const test = (): number => {
  const path = "build/test/cg_sec_exiting_runtime.txt";
  if (save(path, glue("hello", "\n")).isErr() || extend(path, "world\n").isErr()) {
    return -1;
  }
  const text = load(path).unwrapOr("");
  console.log(text);
  return text.length;
};
