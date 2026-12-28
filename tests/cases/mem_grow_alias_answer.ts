// Arrays a helper or a method answers without naming them itself: the answer
// of a call, directly, through a local, or in a `?:`. Each shape comes twice.
// Under `made` the innermost function makes the array, so the function that
// grows it releases it; under `kept` it answers a field of the store, or puts
// its answer in one, so nothing is released. The `.arena` golden pins both,
// and the output is what the store holds after every `kept` one has run.
// `keptDyn`, `keptRows` and `keptLinks` grow an array the helper made and are
// kept all the same: a `Dyn` call answers for every class, and an array of
// arrays or objects can hold older memory. So are `keptSame`, `keptGeneric` and
// `keptInPlace`: the helper made the array, but answers it through a function
// that answers its own parameter, which is taken for older memory.
import { Dyn } from "nish:dyn";

interface Source {
  answer(): i32[];
}

class Fixed implements Source {
  answer(): i32[] {
    return [9, 1];
  }
}

class Counted implements Source {
  answer(): i32[] {
    return [9, 1, 1];
  }
}

class Link {
  n: i32 = 9;

  constructor(owner: Store) {
    owner.last = this;
  }
}

class Store {
  base: i32[] = [9, 1];
  rows: i32[][] = [[9, 1]];
  last: Link | null = null;

  whole(): i32[] {
    return this.base;
  }

  copy(): i32[] {
    return this.base.slice();
  }

  inner(): i32[] {
    return [9, 1];
  }

  viaInner(): i32[] {
    return this.inner();
  }

  viaWhole(): i32[] {
    return this.whole();
  }

  lexConst(n: i32): i32[] {
    const out: i32[] = [];
    out.push(n);
    return out;
  }

  lexLet(n: i32): i32[] {
    let out: i32[] = [];
    out.push(n);
    return out;
  }

  lexKept(n: i32): i32[] {
    const out: i32[] = [9, 1];
    this.base = out;
    return out;
  }
}

const byValue = (a: i32, b: i32): i32 => a - b;
const make = (s: Store): i32[] => [9, s.base.length];
const empty = (): i32[] => [];
const whole = (s: Store): i32[] => s.base;

const sliced = (s: Store): i32[] => s.base.slice();
const sorted = (s: Store): i32[] => s.base.slice().sort(byValue);
const mapped = (s: Store): i32[] => s.base.map((x) => x + 1);
const filtered = (s: Store): i32[] => s.base.filter((x) => x > 1);
const called = (s: Store): i32[] => make(s);
const either = (s: Store): i32[] => (s.base.length > 0 ? make(s) : []);
const lexedConst = (s: Store, n: i32): i32[] => s.lexConst(n);
const lexedLet = (s: Store, n: i32): i32[] => s.lexLet(n);
const local = (s: Store): i32[] => {
  const out = empty();
  out.push(s.base.length);
  return out;
};
const wrapped = (s: Store): i32[] => {
  let out: i32[] = [0];
  out = ([s.base[0]]);
  return out;
};
const sized = (s: Store): i32[] => {
  let out: i32[] = [0];
  out = new Array<i32>(s.base.length);
  return out;
};
const assigned = (s: Store): i32[] => {
  let out: i32[] = [];
  if (s.base.length > 0) {
    out = s.base.slice();
  }
  return out;
};
const resorted = (s: Store): i32[] => {
  let out: i32[] = s.base.slice();
  out = out.sort(byValue);
  return out;
};
const found = (s: Store, n: i32): i32[] | null => {
  if (n < 0) {
    return null;
  }
  return s.base.slice();
};

const sortedKept = (s: Store): i32[] => s.base.sort(byValue);
const calledKept = (s: Store): i32[] => whole(s);
const eitherKept = (s: Store): i32[] => (s.base.length > 0 ? whole(s) : []);
const lexedKept = (s: Store, n: i32): i32[] => s.lexKept(n);
const localKept = (s: Store): i32[] => {
  const out = whole(s);
  return out;
};
const storedKept = (s: Store): i32[] => {
  const out = make(s);
  s.base = out;
  return out;
};
const storedTwice = (s: Store): i32[] => storedKept(s);
const wrappedKept = (s: Store): i32[] => {
  let out: i32[] = [0];
  out = (s.base);
  return out;
};
const assignedKept = (s: Store): i32[] => {
  let out: i32[] = [];
  if (s.base.length > 0) {
    out = s.whole();
  }
  return out;
};
const foundKept = (s: Store, n: i32): i32[] | null => {
  if (n < 0) {
    return null;
  }
  return s.base;
};

const same = (xs: i32[]): i32[] => xs;
const sameOf = <T>(xs: T[]): T[] => xs;
const inPlace = (xs: i32[]): i32[] => {
  xs.sort(byValue);
  return xs;
};
const sameKept = (s: Store): i32[] => same(s.base.slice());
const genericKept = (s: Store): i32[] => sameOf(s.base.slice());
const inPlaceKept = (s: Store): i32[] => inPlace(s.base.slice());

const dynKept = (from: Dyn<Source>): i32[] => from.answer();
const rowsKept = (s: Store): i32[][] => s.rows.slice();
const linksKept = (s: Store): Link[] => [new Link(s)];

const madeSliced = (s: Store, n: i32): i32 => {
  const y = sliced(s);
  y.push(n);
  return y.length;
};
const madeCopy = (s: Store, n: i32): i32 => {
  const y = s.copy();
  y.push(n);
  return y.length;
};
const madeSorted = (s: Store, n: i32): i32 => {
  const y = sorted(s);
  y.push(n);
  return y.length;
};
const madeMapped = (s: Store, n: i32): i32 => {
  const y = mapped(s);
  y.push(n);
  return y.length;
};
const madeFiltered = (s: Store, n: i32): i32 => {
  const y = filtered(s);
  y.push(n);
  return y.length;
};
const madeCalled = (s: Store, n: i32): i32 => {
  const y = called(s);
  y.push(n);
  return y.length;
};
const madeEither = (s: Store, n: i32): i32 => {
  const y = either(s);
  y.push(n);
  return y.length;
};
const madeInner = (s: Store, n: i32): i32 => {
  const y = s.viaInner();
  y.push(n);
  return y.length;
};
const madeLexConst = (s: Store, n: i32): i32 => {
  const y = lexedConst(s, n);
  y.push(n);
  return y.length;
};
const madeLexLet = (s: Store, n: i32): i32 => {
  const y = lexedLet(s, n);
  y.push(n);
  return y.length;
};
const madeLocal = (s: Store, n: i32): i32 => {
  const y = local(s);
  y.push(n);
  return y.length;
};
const madeWrapped = (s: Store, n: i32): i32 => {
  const y = wrapped(s);
  y.push(n);
  return y.length;
};
const madeSized = (s: Store, n: i32): i32 => {
  const y = sized(s);
  y.push(n);
  return y.length;
};
const madeAssigned = (s: Store, n: i32): i32 => {
  const y = assigned(s);
  y.push(n);
  return y.length;
};
const madeResorted = (s: Store, n: i32): i32 => {
  const y = resorted(s);
  y.push(n);
  return y.length;
};
const madeFound = (s: Store, n: i32): i32 => {
  const y = found(s, n);
  if (y === null) {
    return 0;
  }
  y.push(n);
  return y.length;
};

const keptWhole = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = s.viaWhole();
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptSorted = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = sortedKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptCalled = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = calledKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptEither = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = eitherKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptLex = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = lexedKept(s, n);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptLocal = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = localKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptStored = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = storedTwice(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptPass = (s: Store, n: i32): i32 => {
  let sum = 0;
  for (let i = 0; i < 3; i++) {
    const t = [1, 2, 3];
    const y = storedTwice(s);
    for (let k = 0; k < n; k++) {
      y.push(k);
    }
    sum += t[0];
  }
  return sum;
};
const keptWrapped = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = wrappedKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptAssigned = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = assignedKept(s);
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};
const keptFound = (s: Store, n: i32): i32 => {
  const t = [1, 2, 3];
  const y = foundKept(s, n);
  if (y === null) {
    return 0;
  }
  for (let k = 0; k < n; k++) {
    y.push(k);
  }
  return t[0];
};

const keptSame = (s: Store, n: i32): i32 => {
  const y = sameKept(s);
  y.push(n);
  return y.length;
};
const keptGeneric = (s: Store, n: i32): i32 => {
  const y = genericKept(s);
  y.push(n);
  return y.length;
};
const keptInPlace = (s: Store, n: i32): i32 => {
  const y = inPlaceKept(s);
  y.push(n);
  return y.length;
};
const keptDyn = (from: Dyn<Source>, n: i32): i32 => {
  const y = dynKept(from);
  y.push(n);
  return y.length;
};
const keptRows = (s: Store): i32 => {
  const y = rowsKept(s);
  y.push(s.base);
  return y.length;
};
const keptLinks = (s: Store, other: Link): i32 => {
  const y = linksKept(s);
  y.push(other);
  return y.length;
};

// Fills the memory a release would have handed back.
const refill = (): i32 => {
  const z: i32[] = [];
  for (let k = 0; k < 400; k++) {
    z.push(-7);
  }
  return z.length;
};

const show = (label: string, xs: i32[]): void => {
  refill();
  console.log(`${label} ${xs[0]} ${xs[1]} ${xs[xs.length - 1]} ${xs.length}`);
};

export const main = (): i32 => {
  const m = new Store();
  console.log(`${madeSliced(m, 1)} ${madeCopy(m, 1)} ${madeSorted(m, 1)} ${madeMapped(m, 1)} ${madeFiltered(m, 1)}`);
  console.log(`${madeCalled(m, 1)} ${madeEither(m, 1)} ${madeInner(m, 1)} ${madeLexConst(m, 1)} ${madeLexLet(m, 1)}`);
  console.log(`${madeLocal(m, 1)} ${madeWrapped(m, 1)} ${madeSized(m, 1)} ${madeAssigned(m, 1)}`);
  console.log(`${madeResorted(m, 1)} ${madeFound(m, 1)} ${madeFound(m, -1)}`);
  console.log(`${keptSame(m, 1)} ${keptGeneric(m, 1)} ${keptInPlace(m, 1)}`);
  show("made", m.base);
  const a = new Store();
  keptWhole(a, 40);
  show("whole", a.base);
  const b = new Store();
  keptSorted(b, 40);
  show("sorted", b.base);
  const c = new Store();
  keptCalled(c, 40);
  show("called", c.base);
  const d = new Store();
  keptEither(d, 40);
  show("either", d.base);
  const e = new Store();
  keptLex(e, 40);
  show("lex", e.base);
  const f = new Store();
  keptLocal(f, 40);
  show("local", f.base);
  const g = new Store();
  keptStored(g, 40);
  show("stored", g.base);
  const h = new Store();
  keptPass(h, 40);
  show("pass", h.base);
  const i = new Store();
  keptWrapped(i, 40);
  show("wrapped", i.base);
  const j = new Store();
  keptAssigned(j, 40);
  show("assigned", j.base);
  const l = new Store();
  keptFound(l, 40);
  show("found", l.base);
  const k = new Store();
  const count = keptDyn(new Fixed(), 1) + keptDyn(new Counted(), 1);
  console.log(`${count} ${keptRows(k)} ${keptLinks(k, new Link(k))} ${k.rows[0][0]} ${k.last?.n ?? 0}`);
  return 0;
};
