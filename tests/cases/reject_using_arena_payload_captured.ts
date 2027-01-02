// `keep` takes nothing but the `Result`, and answers a number, but it captures an
// object with a field a string fits in, so the payload can outlive the block
// through that. `reject_using_arena_payload_slot` hands the same object over as an
// argument.
class Kept {
  last: string = "";
}

export const main = (): i32 => {
  const k = new Kept();
  const keep = (r: Result<string, i32>): i32 => {
    if (r.isOk()) {
      k.last = r.value;
    }
    return 1;
  };
  let n = 0;
  {
    using a = arena();
    n += keep(readFileSync("package.json"));
  }
  console.log(`${n} ${k.last.length}`);
  return 0;
};
