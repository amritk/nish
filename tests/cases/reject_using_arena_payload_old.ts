// `find` allocates nothing, but the array it is handed was made in the block, so
// its payload may be text of the block: it is not older than the block.
const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1);

export const main = (): i32 => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    const r = find([`name ${i}`], 0);
    if (r.isOk()) {
      last = r.value;
    }
  }
  console.log(last);
  return 0;
};
