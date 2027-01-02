// A listing that a function hands back as the error of a `Result` is still that
// listing, so storing an entry of it is what the block refuses.
class Kept {
  last: string = "";
}

const wrap = (xs: string[]): Result<i32, string[]> => (xs.length > 0 ? Err(xs) : Ok(0));

export const main = (): i32 => {
  const k = new Kept();
  for (let i = 0; i < 2; i++) {
    using a = arena();
    const names = readdirSync("tests");
    if (names.isErr()) {
      return 1;
    }
    const list = wrap(names.value);
    if (list.isErr()) {
      k.last = list.error[0];
    }
  }
  console.log(k.last);
  return 0;
};
