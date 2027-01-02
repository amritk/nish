// A listing read out of a `Result` and handed back by a function is still that
// listing, so storing an entry of it is what the block refuses.
class Kept {
  last: string = "";
}

const same = (xs: string[]): string[] => xs;

export const main = (): i32 => {
  const k = new Kept();
  for (let i = 0; i < 2; i++) {
    using a = arena();
    const names = readdirSync("tests");
    if (names.isErr()) {
      return 1;
    }
    const list = same(names.value);
    k.last = list[0];
  }
  console.log(k.last);
  return 0;
};
