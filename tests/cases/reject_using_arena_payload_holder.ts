// What a holder made in the block gives back is the payload the block read, and a
// `return` from inside the block would hand out its memory.
class Req {
  body: string;
  constructor(body: string) {
    this.body = body;
  }
}

const first = (path: string): string => {
  using a = arena();
  const r = readFileSync(path);
  if (r.isOk()) {
    const q = new Req(r.value);
    return q.body;
  }
  return "";
};

export const main = (): i32 => {
  console.log(first("package.json"));
  return 0;
};
