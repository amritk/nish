// The control: what still releases. `reads` only reads the caller's array
// through the helper, `own` grows an array of its own through the helper, and
// `pass` does that once a pass. Each keeps its scope, which the `.arena` golden
// pins. `ownLet` reassigns the array it grows, which leaves its memory to the
// scope of `main`, the function that calls it. `lexed` and `split` grow the
// array a method and a function made for them: each is handed an object with
// an array in it, which is not what they answer. `reset` grows one
// from a function that may assign its array again. `asked` calls helpers that
// only join `process.argv` into a string. `drained` and `measured` assign a
// fresh array to a `let` where the assignment's value is only compared, or
// read for its length.
class Lexer {
  calls: i32 = 0;
  marks: string[] = [];

  lex(n: i32): string[] {
    const out: string[] = [];
    out.push(`word ${n}`);
    this.calls += 1;
    return out;
  }
}

const same = (xs: i32[]): i32[] => xs;

const reads = (xs: i32[]): i32 => {
  const t: i32[] = [];
  const y = same(xs);
  for (let k = 0; k < 40; k++) {
    t.push(y[0]);
  }
  return t.length;
};

const own = (n: i32): i32 => {
  const t: i32[] = [];
  const y = same(t);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t.length;
};

const ownLet = (n: i32): i32 => {
  let t: i32[] = [];
  for (let k = 0; k < n; k++) {
    t.push(k);
  }
  t = [1];
  t.push(n);
  return t.length;
};

const pass = (n: i32): i32 => {
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const t: i32[] = [];
    const y = same(t);
    for (let k = 0; k < 10; k++) {
      y.push(k);
    }
    sum += t.length;
  }
  return sum;
};

const lexed = (lexer: Lexer, n: i32): i32 => {
  const words = lexer.lex(n);
  words.push("eof");
  return words.length;
};

const splitWith = (lexer: Lexer, n: i32): string[] => {
  let out: string[] = [];
  out.push(`part ${n} of ${lexer.calls}`);
  return out;
};

const split = (lexer: Lexer, n: i32): i32 => {
  const parts = splitWith(lexer, n);
  parts.push("eof");
  return parts.length;
};

const resetWith = (lexer: Lexer, n: i32): string[] => {
  let out: string[] = [];
  if (n > lexer.calls) {
    out = ["reset"];
  }
  return out;
};

const reset = (lexer: Lexer, n: i32): i32 => {
  const parts = resetWith(lexer, n);
  parts.push("eof");
  return parts.length;
};

const isLoud = (): boolean => process.argv.join(" ").indexOf("--loud") >= 0;

const isQuiet = (): boolean => {
  const all = process.argv;
  return all.join(" ").indexOf("--quiet") >= 0;
};

const asked = (n: i32): i32 => {
  const t: i32[] = [];
  const y = same(t);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return isLoud() || isQuiet() ? 0 : t.length;
};

const upTo = (n: i32): i32[] | null => (n > 3 ? null : [n, n]);

const drained = (): i32 => {
  let got: i32[] | null = null;
  let n = 0;
  while ((got = upTo(n)) !== null) {
    n++;
  }
  return got === null ? n : 0;
};

const measured = (n: i32): i32 => {
  let got: i32[] = [];
  const size = (got = [n, n, n]).length;
  return size + got[0];
};

export const main = (): i32 => {
  const xs = [9, 1];
  console.log(`${reads(xs)} ${own(30)} ${ownLet(20)} ${pass(3)} ${xs.length}`);
  const lexer = new Lexer();
  console.log(`${lexed(lexer, 5)} ${split(lexer, 6)} ${reset(lexer, 7)} ${lexer.calls} ${asked(7)}`);
  console.log(`${drained()} ${measured(4)}`);
  return 0;
};
