// `keep` answers a number and allocates nothing, but the object it is handed has a
// field a string fits in, so the payload can outlive the block through it. The
// twin with nowhere to store it is `mem_using_arena_payload_confined`.
class Box {
  s: string = "";
}

const keep = (r: Result<string, i32>, b: Box): i32 => {
  if (r.isErr()) {
    return 0;
  }
  b.s = r.value;
  return 1;
};

export const main = (): i32 => {
  const b = new Box();
  let n = 0;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    n += keep(readFileSync("package.json"), b);
  }
  console.log(b.s);
  return n;
};
