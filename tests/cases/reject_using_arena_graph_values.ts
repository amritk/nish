// `values()` of a `Map` older than the block hands out what that `Map` holds, so a
// push onto it stores the block's array into older memory.
export const main = (): i32 => {
  const lists = new Map<string, i32[][]>();
  lists.set("k", []);
  {
    using a = arena();
    const fresh: i32[] = [1, 7];
    for (const list of lists.values()) {
      list.push(fresh);
    }
  }
  console.log(`${lists.size}`);
  return 0;
};
