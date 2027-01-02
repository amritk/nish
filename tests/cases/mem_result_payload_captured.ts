// The payload of a `Result` in an object or array that an arrow captures: the
// arrow stores it in a longer-lived object, so the helper keeps the payload and
// its caller must not release the file it read. `churn` overwrites what a wrong
// rewind would free, and `tests/run.js` runs the program under the address
// sanitizer too.

class Box {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
}

class Kept {
  last: string = "";
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const inObject = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const box = new Box(r.value);
  [1, 2].forEach((x) => {
    k.last = box.s;
  });
  return 1;
};

const inArray = (r: Result<string, i32>, k: Kept): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const all: string[] = [r.value];
  [1, 2].forEach((x) => {
    k.last = all[0];
  });
  return 1;
};

const readObject = (path: string, k: Kept): i32 => inObject(readFileSync(path), k);
const readArray = (path: string, k: Kept): i32 => inArray(readFileSync(path), k);

export const main = (): i32 => {
  const path = "build/mem_result_payload_captured.txt";
  mkdirSync("build").isOk();
  writeFileSync(path, "the payload of the file").isOk();
  const a = new Kept();
  const b = new Kept();
  const done = readObject(path, a) + readArray(path, b);
  console.log(`${churn()} ${done}`);
  console.log(a.last);
  console.log(b.last);
  return 0;
};
