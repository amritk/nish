// A listing read out of a `Result` behind `??` is still that listing, so storing
// an entry of it is what the block refuses.
class Kept {
  last: string = "";
}

const same = (xs: string[] | null): string[] | null => xs;

export const main = (): i32 => {
  const k = new Kept();
  const none = same(null);
  for (let i = 0; i < 2; i++) {
    using a = arena();
    const names = readdirSync("tests");
    if (names.isErr()) {
      return 1;
    }
    const list = none ?? names.value;
    k.last = list[0];
  }
  console.log(k.last);
  return 0;
};
