// A callee with more parameters than the analysis tracks (30) is not followed, so
// the block loses its graph, and `s`, which `addTo` stores into, is refused.
class Section {
  lines: string[] = [];

  add(line: string): void {
    this.lines.push(line);
  }
}

const addTo = (to: Section, p1: i32, p2: i32, p3: i32, p4: i32, p5: i32, p6: i32, p7: i32, p8: i32, p9: i32, p10: i32, p11: i32, p12: i32, p13: i32, p14: i32, p15: i32, p16: i32, p17: i32, p18: i32, p19: i32, p20: i32, p21: i32, p22: i32, p23: i32, p24: i32, p25: i32, p26: i32, p27: i32, p28: i32, p29: i32, p30: i32): void => {
  to.add(`${p1 + p30}`);
};

export const main = (): i32 => {
  const n = 3;
  {
    using a = arena();
    const s = new Section();
    addTo(s, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n, n);
  }
  return 0;
};
