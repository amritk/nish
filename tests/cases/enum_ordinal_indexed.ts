// The ordinal of a three-valued enum is in `[0, 2]`, so it indexes an array
// known to hold three elements with no bounds check: a literal, a constant
// table, a `new Array` sized by `enumCount`, in a local or a field, and through
// a sum the range still bounds. No function here calls a `nish_panic_*`.
enum Level {
  Low = 10,
  Mid = 20,
  High = 40,
}

const WEIGHTS: readonly i32[] = [1, 5, 25];

const direct = (level: Level): i32 => {
  const table: i32[] = [100, 200, 300];
  return table[enumOrdinal(level)];
};

const constant = (level: Level): i32 => WEIGHTS[enumOrdinal(level)];

const local = (level: Level): i32 => {
  const table: i32[] = [7, 8, 9];
  const at = enumOrdinal(level);
  return table[at];
};

const after = (level: Level): i32 => {
  const table: i32[] = [0, 11, 12, 13];
  return table[enumOrdinal(level) + 1];
};

const sized = (level: Level): i32 => {
  const seen = new Array<i32>(enumCount(level));
  seen[enumOrdinal(level)] = 6;
  return seen[enumOrdinal(level)];
};

class Tally {
  counts: i32[] = [];

  reset(level: Level): i32 {
    this.counts = new Array<i32>(enumCount(level));
    this.counts[enumOrdinal(level)] = 4;
    return this.counts[enumOrdinal(level)];
  }
}

export const main = (): i32 => {
  const tally = new Tally();
  const levels: Level[] = [Level.Low, Level.Mid, Level.High];
  for (const level of levels) {
    console.log(direct(level));
    console.log(constant(level));
    console.log(local(level));
    console.log(after(level));
    console.log(sized(level));
    console.log(tally.reset(level));
  }
  return 0;
};
