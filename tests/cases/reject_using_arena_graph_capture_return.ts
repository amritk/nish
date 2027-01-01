// The arrow answers `kept`, which it captured, so the array the block grows is
// older than the block.
const each = (f: () => i32[]): void => {
  {
    using a = arena();
    const rows: i32[][] = [];
    rows.push([1]);
    f().push(rows.length);
  }
};

export const main = (): i32 => {
  const kept: i32[] = [5];
  each((): i32[] => {
    return kept;
  });
  console.log(`${kept.length}`);
  return 0;
};
