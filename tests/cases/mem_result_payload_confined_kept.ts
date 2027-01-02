// The twins of `mem_result_payload_confined`: each function here can put the
// payload somewhere that outlives the call, by one way that a type leaves open.
// It stores the payload in an object, or an object inside one, or an array, or
// the object behind either arm of a `Result`, or the one member of a union with
// a string field; or it returns the payload. Each read must then stay until the
// function that holds the keeper returns, so `true` is printed for every one
// after its memory would have been used again.

class Box {
  s: string = "";
  // The receiver is a way out like any parameter.
  put(r: Result<string, i32>): i32 {
    if (r.isErr()) {
      return 0;
    }
    this.s = r.value;
    return 1;
  }
}

class Outer {
  box: Box = new Box();
}

class Maybe {
  s: string | null = null;
}

interface Row {
  s: string;
}

enum Kind {
  Plain,
  Text,
}

class Plain {
  readonly kind: Kind.Plain = Kind.Plain;
}

class Text {
  readonly kind: Kind.Text = Kind.Text;
  s: string = "";
}

type Either = Plain | Text;

const inField = (r: Result<string, i32>, b: Box): i32 => {
  if (r.isErr()) {
    return 0;
  }
  b.s = r.value;
  return 1;
};

const inNested = (r: Result<string, i32>, o: Outer): i32 => {
  if (r.isErr()) {
    return 0;
  }
  o.box.s = r.value;
  return 1;
};

const inNullable = (r: Result<string, i32>, m: Maybe): i32 => {
  if (r.isErr()) {
    return 0;
  }
  m.s = r.value;
  return 1;
};

const inRow = (r: Result<string, i32>, row: Row): i32 => {
  if (r.isErr()) {
    return 0;
  }
  row.s = r.value;
  return 1;
};

const inUnion = (r: Result<string, i32>, e: Either): i32 => {
  if (r.isErr()) {
    return 0;
  }
  if (e.kind === Kind.Text) {
    e.s = r.value;
  }
  return 1;
};

const inArray = (r: Result<string, i32>, into: string[]): i32 => {
  if (r.isErr()) {
    return 0;
  }
  into.push(r.value);
  return 1;
};

const okOf = (b: Box, i: i32): Result<Box, i32> => (i < 0 ? Err(i) : Ok(b));
const inOkArm = (r: Result<string, i32>, q: Result<Box, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  if (q.isErr()) {
    return 0;
  }
  q.value.s = r.value;
  return 1;
};

const errOf = (b: Box, i: i32): Result<i32, Box> => (i < 0 ? Ok(i) : Err(b));
const inErrArm = (r: Result<string, i32>, q: Result<i32, Box>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  if (q.isOk()) {
    return 0;
  }
  q.error.s = r.value;
  return 1;
};

const returned = (r: Result<string, i32>): string => (r.isErr() ? "" : r.value);

// The function makes the payload itself, and stores it or returns it.
const readInto = (path: string, b: Box): i32 => inField(readFileSync(path), b);
const readBack = (path: string): string => returned(readFileSync(path));
const readIntoOk = (path: string, q: Result<Box, i32>): i32 => inOkArm(readFileSync(path), q);
const readIntoErr = (path: string, q: Result<i32, Box>): i32 => inErrArm(readFileSync(path), q);

// Writes over whatever the arena has taken back.
const churn = (n: i32): i32 => {
  const junk: string[] = [];
  for (let i = 0; i < n; i++) {
    junk.push(`XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX ${i}`);
  }
  return junk.length;
};

const once = (path: string, show: boolean): i32 => {
  const field = new Box();
  const method = new Box();
  const own = new Box();
  const ok = new Box();
  const err = new Box();
  const ownOk = new Box();
  const ownErr = new Box();
  const nested = new Outer();
  const nullable = new Maybe();
  const row: Row = { s: "" };
  const text = new Text();
  const array: string[] = [];
  let back = "";
  let read = "";
  let n = 0;
  for (let i = 0; i < 2; i++) {
    n += inField(readFileSync(path), field);
    n += method.put(readFileSync(path));
    n += inNested(readFileSync(path), nested);
    n += inNullable(readFileSync(path), nullable);
    n += inRow(readFileSync(path), row);
    n += inUnion(readFileSync(path), text);
    n += inArray(readFileSync(path), array);
    n += inOkArm(readFileSync(path), okOf(ok, i));
    n += inErrArm(readFileSync(path), errOf(err, i));
    n += readInto(path, own);
    n += readIntoOk(path, okOf(ownOk, i));
    n += readIntoErr(path, errOf(ownErr, i));
    back = returned(readFileSync(path));
    read = readBack(path);
  }
  const want = readFileSync(path).unwrapOr("none");
  n += churn(400);
  if (show) {
    console.log(`field ${field.s === want}`);
    console.log(`method ${method.s === want}`);
    console.log(`nested ${nested.box.s === want}`);
    console.log(`nullable ${(nullable.s ?? "") === want}`);
    console.log(`row ${row.s === want}`);
    console.log(`union ${text.s === want}`);
    console.log(`array ${array[0] === want && array[1] === want}`);
    console.log(`ok arm ${ok.s === want}`);
    console.log(`error arm ${err.s === want}`);
    console.log(`returned ${back === want}`);
    console.log(`read and stored ${own.s === want}`);
    console.log(`read and stored, ok arm ${ownOk.s === want}`);
    console.log(`read and stored, error arm ${ownErr.s === want}`);
    console.log(`read and returned ${read === want}`);
  }
  return n;
};

export const main = (): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    n += once("package.json", i === 2);
  }
  console.log(`${n}`);
  return 0;
};
