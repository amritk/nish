// Neither builtin calls anything, so a length tested before one still holds
// after it: `count` and `ordinal` index with no bounds check.
enum Level {
  Low = 10,
  High = 20,
}

class Tally {
  counts: i32[] = [4, 5, 6];

  count(level: Level): i32 {
    if (this.counts.length === 3) {
      const n = enumCount(level);
      if (n > 0) {
        return this.counts[2];
      }
    }
    return -1;
  }

  ordinal(level: Level): i32 {
    if (this.counts.length === 3) {
      const at = enumOrdinal(level);
      if (at >= 0) {
        return this.counts[2];
      }
    }
    return -1;
  }
}

export const main = (): i32 => {
  const tally = new Tally();
  console.log(tally.count(Level.Low));
  console.log(tally.ordinal(Level.High));
  return 0;
};
