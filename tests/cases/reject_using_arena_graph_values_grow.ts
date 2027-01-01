// Growing what an older `Map` holds moves its storage into the arena, even when
// what is pushed is a number.
class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

export const main = (): i32 => {
  const lists = new Map<string, i32[]>();
  lists.set("k", []);
  {
    using a = arena();
    const box = new Box();
    box.put([1]);
    for (const list of lists.values()) {
      list.push(box.xs.length);
    }
  }
  console.log(`${lists.size}`);
  return 0;
};
