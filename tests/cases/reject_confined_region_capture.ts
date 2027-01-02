// `put` names no class with room for a string, and a region's object has one: an
// arrow that carries the payload in would leave it there.
import { Region, enter, region } from "nish:region";

class Item {
  text: string = "none";
}

const build = (): Item => new Item();

const put = (g: Region<Item>, r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const text = r.value;
  return enter(g, (item: Item): i32 => {
    item.text = text;
    return 1;
  });
};

export const main = (): i32 => {
  const g: Region<Item> = region(build);
  return put(g, readFileSync("package.json"));
};
