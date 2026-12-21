// `xs.slice(start, end)` of numbers or booleans is one `memcpy` into a block
// of exactly `end - start` elements (`append.exact`, src/codegen/arrays.ts),
// which a later push grows like any other array. A string or a record
// element keeps the element loop. Every copy leaves the source alone.
interface P {
  x: i32;
  y: i32;
}

export const main = (): void => {
  const bytes: u8[] = [1, 2, 3, 4, 5];
  const cut = bytes.slice(1, 4);
  cut.push(9);
  cut[0] = 7;
  console.log(`${cut.length} ${cut[0]} ${cut[2]} ${cut[3]} ${bytes[1]}`);
  const words: i32[] = [10, 20, 30];
  const all = words.slice();
  all.push(40);
  console.log(`${all.length} ${all[0]} ${all[3]} ${words.slice(3).length}`);
  const flags: boolean[] = [true, false, true];
  console.log(`${flags.slice(1)[0]} ${flags.slice(1)[1]}`);
  const names: string[] = ["a", "b", "c"];
  console.log(names.slice(1, 3).join(""));
  const points: P[] = [{ x: 1, y: 2 }, { x: 3, y: 4 }];
  const moved = points.slice(1);
  moved[0].x = 8;
  console.log(`${moved.length} ${moved[0].x} ${points[1].x}`);
};
