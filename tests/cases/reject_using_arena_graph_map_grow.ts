// The section is the block's and the map put into it is not. No fresh key or
// value goes in, but `set` may grow the older map's table into the block's memory.
class Section {
  counts: Map<string, i32> = new Map<string, i32>();
}

export const main = (): i32 => {
  const kept = new Map<string, i32>();
  const n = process.argv.length;
  {
    using a = arena();
    const section = new Section();
    section.counts = kept;
    section.counts.set("arguments", n);
  }
  return kept.size;
};
