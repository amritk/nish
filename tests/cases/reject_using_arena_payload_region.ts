// `make` takes a path and answers a number, but it builds and enters a region, whose
// blocks the program owns. The block is refused rather than proved.
import { Region, enter, region } from "nish:region";

class Item {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
}

const build = (): Item => new Item("none");

const size = (item: Item): i32 => item.text.length;

const make = (path: string): i32 => {
  const r = readFileSync(path);
  const g: Region<Item> = region(build);
  return r.isOk() ? enter(g, size) : 0;
};

export const main = (): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    n += make("package.json");
  }
  return n;
};
