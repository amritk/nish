// `readFileSync` bumps its text out of the arena with the `Result` that
// holds it, so a function that returns the text read out of that `Result`
// (`r.value`, `r.unwrapOr(d)`, `r.expect(m)`, `??` over the payload, a
// `string | null` local set or reassigned from `.value`)
// must not get an automatic arena scope (WP6) any more than one returning the
// whole `Result` (`mem_read_scope`): its `nish_arena_release` would rewind past
// the bytes the caller is about to read, and the next allocation would
// overwrite them. The same holds for a function of this program that answers
// the `Result` (`load`), for a wrapper of that function (`wrap`: the fresh
// payload is a fixpoint over the call graph), and for text pushed into an
// array the function returns. Each function also allocates a label that does flow locally, and
// `main` churns the arena before printing what each one answered. A function
// that only measures the payload (`lengthOf`) keeps its scope: the fix follows
// the payload, and does not make every `Result` call escape.
const load = (path: string): Result<string, i32> => readFileSync(path);

const wrap = (path: string): Result<string, i32> => load(path);

const viaLocal = (path: string): string => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  const text: string | null = read.isErr() ? null : read.value;
  return label.length > 0 && text !== null ? text : "";
};

const viaTernary = (path: string): string => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  return label.length === 0 || read.isErr() ? "" : read.value;
};

const viaUnwrap = (path: string): string => {
  const label = `read ${path}`;
  return label.length > 0 ? readFileSync(path).unwrapOr("") : "";
};

const viaCallee = (path: string): string => {
  const label = `read ${path}`;
  const read = load(path);
  return label.length === 0 || read.isErr() ? "" : read.value;
};

const viaWrapper = (path: string): string => {
  const label = `read ${path}`;
  const read = wrap(path);
  return label.length === 0 || read.isErr() ? "" : read.value;
};

const viaExpect = (path: string): string => {
  const label = `read ${path}`;
  return label.length > 0 ? readFileSync(path).expect("readable") : "";
};

const viaNullish = (path: string): string => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  const text: string | null = label.length === 0 || read.isErr() ? null : read.value;
  return text ?? "";
};

const viaLet = (path: string): string => {
  const label = `read ${path}`;
  let text = label;
  const read = readFileSync(path);
  if (read.isOk()) {
    text = read.value;
  }
  return text;
};

const lengthOf = (path: string): i32 => {
  const label = `read ${path}`;
  const read = readFileSync(path);
  return label.length > 0 && read.isOk() ? read.value.length : -1;
};

const viaArray = (path: string): string[] => {
  const label = `read ${path}`;
  const out: string[] = [];
  const read = readFileSync(path);
  if (label.length > 0 && read.isOk()) {
    out.push(read.value);
  }
  return out;
};

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

export const main = (): number => {
  const path = "build/test/mem_read_value_scope.txt";
  if (writeFileSync(path, "kept").isErr()) {
    return 1;
  }
  const a = viaLocal(path);
  churn();
  const b = viaTernary(path);
  churn();
  const c = viaUnwrap(path);
  churn();
  const d = viaCallee(path);
  churn();
  const e = viaArray(path);
  churn();
  const w = viaWrapper(path);
  churn();
  const f = viaExpect(path);
  churn();
  const g = viaNullish(path);
  churn();
  const h = viaLet(path);
  churn();
  const n = lengthOf(path);
  churn();
  console.log(a);
  console.log(b);
  console.log(c);
  console.log(d);
  for (const line of e) {
    console.log(line);
  }
  console.log(w);
  console.log(f);
  console.log(g);
  console.log(h);
  console.log(n);
  return 0;
};
