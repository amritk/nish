// #2895: a function that is passed a `Result` and hands its payload back
// through `r.orReturn()`, inside a `Result` of its own, keeps nothing of the
// `Result` itself, and that was once read as keeping nothing of the payload.
// `load` then rewound the arena over the string it was about to return, and
// `churn` wrote over it.

const payload = (r: Result<string, i32>): Result<string, i32> => {
  const text = r.orReturn();
  return Ok(text);
};

const load = (path: string): string => {
  const text = payload(readFileSync(path));
  return path.length === 0 ? "" : text.unwrapOr("");
};

// Reuse the arena above wherever the payload lives.
const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

export const main = (): void => {
  const path = "build/mem_result_payload_or_return.txt";
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  const kept = load(path);
  console.log(`${churn()} ${kept}`);
};
