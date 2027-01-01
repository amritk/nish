// The same loop in a callee: what `values()` hands out there is what the
// parameter holds.
const fill = (lists: Map<string, i32[][]>, fresh: i32[]): void => {
  for (const list of lists.values()) {
    list.push(fresh);
  }
};

export const main = (): i32 => {
  const lists = new Map<string, i32[][]>();
  lists.set("k", []);
  {
    using a = arena();
    const fresh: i32[] = [1, 7];
    fill(lists, fresh);
  }
  console.log(`${lists.size}`);
  return 0;
};
