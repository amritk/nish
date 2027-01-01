// A call that gathers a rest parameter is not one the analysis follows, so the
// block loses its graph, and `s`, which `addAll` stores into, is refused.
class Section {
  lines: string[] = [];

  add(line: string): void {
    this.lines.push(line);
  }
}

const addAll = (to: Section, ...xs: i32[]): void => {
  for (const x of xs) {
    to.add(`${x}`);
  }
};

export const main = (): i32 => {
  const n = 3;
  {
    using a = arena();
    const s = new Section();
    addAll(s, 1, n);
  }
  return 0;
};
