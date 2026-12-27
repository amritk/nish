// Every way a clause ends without a `break` of its own: `panic`, a nested
// `switch` with a `default` whose clauses all leave, an endless loop, an
// `if`/`else` that leaves by both arms, a block, a `continue` and
// `process.exit`. None of them can run into the clause after it.
const ends = (n: i32, m: i32): i32 => {
  switch (n) {
    case 0:
      switch (m) {
        case 0:
          return 1;
        default:
          return 2;
      }
    case 1:
      for (let i: i32 = m; ; i++) {
        if (i % 5 === 0) {
          return i;
        }
      }
    case 2:
      if (m > 0) {
        return 20;
      } else {
        return 21;
      }
    case 3: {
      const capped = m > 9 ? 9 : m;
      return capped;
    }
    case 4:
      panic("four");
    case 5:
      process.exit(3);
    case 6:
    case 7:
      return 67;
    default:
      return -1;
  }
};

const skips = (): i32 => {
  let sum: i32 = 0;
  for (let i: i32 = 0; i < 4; i++) {
    switch (i) {
      case 1:
        continue;
      case 2:
        sum += 10;
        break;
      default:
        sum += 1;
    }
    sum += 100;
  }
  return sum;
};

export const main = (): void => {
  console.log(`${ends(0, 0)} ${ends(0, 1)} ${ends(1, 7)}`);
  console.log(`${ends(2, 1)} ${ends(2, 0)} ${ends(3, 4)}`);
  console.log(`${ends(6, 0)} ${ends(7, 0)} ${ends(8, 0)} ${skips()}`);
};
