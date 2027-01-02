// A callee that hands on the payload of its `Result` parameter in every shape
// other than a plain return: inside an array or object literal, through a
// method, a generic, a recursion, an alias, a second function and a new
// `Result`. Each caller returns or stores what it got, so the payload outlives
// the caller and the caller must not rewind its arena. `churn` overwrites
// whatever a wrong rewind gave back.
interface Named {
  name: string;
  n: i32;
}

class Box {
  s: string;
  constructor(s: string) {
    this.s = s;
  }
  take(r: Result<string, i32>): i32 {
    this.s = r.unwrapOr("");
    return 0;
  }
  give(r: Result<string, i32>): string {
    return r.unwrapOr("");
  }
}

const churn = (): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < 64; i++) {
    junk.push(`overwrite the rewound arena ${i}`);
  }
  return junk.length;
};

const makeNamed = (n: i32): Result<Named, i32> => {
  if (n < 0) {
    return Err(1);
  }
  const made: Named = { name: `record number ${n}`, n: n };
  return Ok(made);
};

const nameOf = (r: Result<Named, i32>): string => (r.isErr() ? "" : r.value.name);

const fieldOfPayload = (n: i32): string => {
  const t = nameOf(makeNamed(n));
  return n === 99 ? "" : t;
};

const down = (r: Result<string, i32>, n: i32): string => {
  if (n <= 0) {
    return r.unwrapOr("");
  }
  return down(r, n - 1);
};

const recursion = (p: string): string => {
  const t = down(readFileSync(p), 3);
  return p.length === 0 ? "" : t;
};

const pick = <T>(r: Result<T, i32>, d: T): T => r.unwrapOr(d);

const generic = (p: string): string => {
  const t = pick(readFileSync(p), "");
  return p.length === 0 ? "" : t;
};

const methodStores = (b: Box, p: string): i32 => b.take(readFileSync(p));

const methodReturns = (b: Box, p: string): string => {
  const t = b.give(readFileSync(p));
  return p.length === 0 ? "" : t;
};

const inArray = (r: Result<string, i32>): string[] => [r.unwrapOr("")];

const arrayLiteral = (p: string): string => {
  const t = inArray(readFileSync(p));
  return p.length === 0 ? "" : t[0];
};

const inObject = (r: Result<string, i32>): Named => ({ name: r.unwrapOr(""), n: 1 });

const objectLiteral = (p: string): string => {
  const t = inObject(readFileSync(p));
  return p.length === 0 ? "" : t.name;
};

const same = (r: Result<string, i32>): Result<string, i32> => r;

const theResultItself = (p: string): string => {
  const t = same(readFileSync(p));
  return p.length === 0 ? "" : t.unwrapOr("");
};

const rewrap = (r: Result<string, i32>): Result<string, string> => {
  if (r.isErr()) {
    return Err("no");
  }
  return Ok(r.value);
};

const newResult = (p: string): string => {
  const t = rewrap(readFileSync(p));
  return p.length === 0 ? "" : t.unwrapOr("");
};

const aliased = (r: Result<string, i32>): string => {
  const q = r;
  let s = "";
  if (q.isOk()) {
    s = q.value;
  }
  return s;
};

const alias = (p: string): string => {
  const held = readFileSync(p);
  const t = aliased(held);
  return p.length === 0 ? "" : t;
};

const nested = (r: Result<string, i32>): string => {
  const inner = (k: string): string => k;
  return inner(r.unwrapOr(""));
};

const nestedArrow = (p: string): string => {
  const t = nested(readFileSync(p));
  return p.length === 0 ? "" : t;
};

export const main = (): void => {
  const p = "build/mem_result_payload_shapes.txt";
  mkdirSync("build").isOk();
  console.log(writeFileSync(p, "the payload of the file").isOk());
  const box = new Box("");
  const a = fieldOfPayload(7);
  churn();
  console.log(`field ${a}`);
  const b = recursion(p);
  churn();
  console.log(`recursion ${b}`);
  const c = generic(p);
  churn();
  console.log(`generic ${c}`);
  methodStores(box, p);
  churn();
  console.log(`method stores ${box.s}`);
  const d = methodReturns(box, p);
  churn();
  console.log(`method returns ${d}`);
  const e = arrayLiteral(p);
  churn();
  console.log(`array ${e}`);
  const f = objectLiteral(p);
  churn();
  console.log(`object ${f}`);
  const g = theResultItself(p);
  churn();
  console.log(`result ${g}`);
  const h = newResult(p);
  churn();
  console.log(`new result ${h}`);
  const i = alias(p);
  churn();
  console.log(`alias ${i}`);
  const j = nestedArrow(p);
  churn();
  console.log(`nested ${j}`);
};
