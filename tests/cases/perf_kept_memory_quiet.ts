import { getenv } from "nish:process";

// No retention warning on any function below. Each one that answers a number
// releases what it allocates when it returns, whoever calls it and however
// deep in a chain. The ones that answer or store a string hand that memory to
// whoever holds it.

// A string `let` reassigned in its own function: its scope releases both
// values on return.
const relabel = (n: i32): i32 => {
  let s = "none";
  if (n > 2) {
    s = `b${n}`;
  }
  return s.length;
};

// Each value its own `const`: the function's scope releases it on return.
const fixed = (n: i32): i32 => {
  const s = n > 2 ? `b${n}` : "none";
  return s.length;
};

// The same reassignment bracketed by an arena block.
const scoped = (n: i32): i32 => {
  using a = arena();
  let s = "none";
  if (n > 2) {
    s = `b${n}`;
  }
  return s.length;
};

// A `Result` reassigned after it is inspected stays in the function's scope.
const pick = (n: i32): i32 => {
  let r: Result<i32, string> = Ok(n);
  if (n % 3 === 0 && r.isOk()) {
    r = Err("three");
  }
  return r.unwrapOr(-1);
};

// How the growing loop below reaches `relabel`. `outer` allocates nothing
// itself, and what `relabel` allocates is gone before it returns here.
const outer = (n: i32): i32 => relabel(n) + 1;

// Fills an array of its own on every call and releases it on return. Only
// `prepare` and `Style.get` call it, no loop directly.
const tally = (n: i32): i32 => {
  const xs: string[] = [];
  xs.push(`${n}`);
  return xs.length;
};

class Setup {
  prepared: boolean = false;
  label: string = "";
}

// A direct callee whose only allocation is the string it stores into its
// parameter: it fills a parameter, so it keeps that memory on purpose.
const prepare = (s: Setup): void => {
  if (s.prepared) {
    return;
  }
  s.prepared = true;
  s.label = `${tally(3)}`;
};

class Style {
  value: string | null = null;

  // A direct callee that answers a string: its caller owns that memory.
  get(n: i32): string {
    const known = this.value;
    if (known !== null) {
      return known;
    }
    const v = `${tally(n)}`;
    this.value = v;
    return v;
  }
}

const isNo = (value: string): boolean => value === "0" || value === "no";
const saysNo = (value: string | null): boolean => value !== null && isNo(value);

// The string `getenv` answers is handed to `saysNo`, which only reads it.
const envSaysNo = (name: string): boolean => saysNo(getenv(name));

// An array literal handed to a function, an element at a time, and the
// function only reads it.
const argc = (argv: string[]): i32 => argv.length;
const listed = (n: i32): i32 => argc(["x", `${n}`]);

// An object literal handed to a function the same way.
interface Pair {
  k: string;
}
const keyLength = (p: Pair): i32 => p.k.length;
const paired = (n: i32): i32 => keyLength({ k: `${n}` });

// A literal that is only read: `join` copies its elements into a new string.
const joined = (n: i32): i32 => ["a", `${n}`].join(",").length;

// Two deep: the loop calls `keepVia`, which answers a string and so takes no
// scope of its own for it, and `keepDeep` behind it fills an array on every
// pass and releases it on return.
const keepDeep = (n: i32): i32 => {
  const xs: string[] = [];
  xs.push(`${n}`);
  return xs.length;
};
const keepVia = (n: i32): string => `${keepDeep(n)}`;

export const main = (): void => {
  const setup = new Setup();
  const style = new Style();
  const names: string[] = [];
  // Passes that grow an older array, so the pass itself releases nothing.
  for (let i = 0; i < 1000; i++) {
    names.push(`${fixed(i) + scoped(i) + pick(i) + outer(i) + listed(i) + paired(i) + joined(i)}${keepVia(i)}`);
    prepare(setup);
    names.push(`${style.get(i)}${envSaysNo("NISH_KEPT_MEMORY_UNSET") ? 1 : 0}`);
  }
  // Passes with nothing older than the pass: each pass releases its own
  // memory too.
  let total = 0;
  for (let i = 0; i < 1000; i++) {
    total = total + relabel(i);
  }
  // Passes that grow an older array, around a block that releases its work.
  for (let i = 0; i < 1000; i++) {
    let n = 0;
    {
      using a = arena();
      n = relabel(i);
    }
    names.push(`${n}`);
  }
  console.log(`${names.length} ${names[1998]} ${names[2999]} ${total} ${relabel(7)} ${setup.label}`);
};
