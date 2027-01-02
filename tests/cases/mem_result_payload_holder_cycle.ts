// Three arrays and two `let` strings, where deciding one holder comes back to a
// local whose own answer is not settled yet. That answer is only assumed, so what
// rests on it is `kept`, as the golden `.arena` says for the call in `by`. Nothing
// here escapes: the rule gives up memory rather than trust an assumption.
const cycle = (r: Result<string, i32>, labels: string[]): i32 => {
  if (r.isErr()) {
    return labels.length;
  }
  let u = "";
  let s = r.value;
  const held: string[] = [];
  const left: string[] = [];
  const right: string[] = [];
  held.push(s);
  right.push(u);
  left.push(u);
  u = held[0];
  return s.length + u.length;
};

const by = (path: string, labels: string[]): i32 => cycle(readFileSync(path), labels);

export const main = (): i32 => {
  const path = "build/mem_result_payload_holder_cycle.txt";
  mkdirSync("build").isOk();
  console.log(`${writeFileSync(path, "the payload of the file").isOk()}`);
  console.log(`${by(path, [])}`);
  return 0;
};
