// A counter raised at most once a pass of a `while` loop is bounded by its
// entry value plus the loop's passes. `end` starts at 1 and steps by one every
// pass below an `i32` limit, so the loop makes at most 2^31 - 2 passes:
// `segments` is at most 2^31 - 3 on entry to the body, where `segments + 1`
// cannot overflow, and at most 2^31 - 2 after the loop, where it cannot
// either. In `decoded` the step is an `if` whose arms both step `i`, by three
// or by one, and `i < raw.length - 2` keeps the larger step in range. Every
// `+ 1` on a counter is a plain `add nsw` (src/analysis/bounds.ts, "Bounded
// accumulation").
export const slashes = (path: u8[], limit: i32): i32 => {
  let segments: i32 = 0;
  let end: i32 = 1;
  while (end < limit) {
    if (end >= path.length) {
      break;
    }
    if (toI32(path[end]) === 47) {
      segments = segments + 1;
    }
    end += 1;
  }
  return segments + 1;
};

export const decoded = (raw: u8[]): i32 => {
  let length: i32 = 0;
  let i: i32 = 0;
  while (i < raw.length) {
    if (toI32(raw[i]) === 37 && i < raw.length - 2) {
      i += 3;
    } else {
      i += 1;
    }
    length = length + 1;
  }
  return length;
};

export const main = (): number => {
  const path: u8[] = [47, 97, 47, 98, 99, 47, 100];
  const raw: u8[] = [97, 37, 50, 48, 98];
  console.log(`${slashes(path, 7)} ${slashes(path, 3)} ${decoded(raw)}`);
  return 0;
};
