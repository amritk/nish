// A call inside a `using arena()` block whose function can reach no memory with
// room for a pointer, and answers a number, leaves nothing in the block that
// anything outside it can name. So the block may hold the call, whatever the
// function does with the memory in between: `handle` stores the payload in an
// object, and `pass` reads the file itself.
// `reject_using_arena_payload_slot` and `reject_using_arena_payload_answer` are
// the twins the block must refuse.

class Job {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
  size(): i32 {
    return this.text.length;
  }
}

const handle = (r: Result<string, i32>): i32 => {
  if (r.isErr()) {
    return 0;
  }
  const j = new Job(r.value);
  return j.size();
};

const pass = (path: string): i32 => handle(readFileSync(path));

export const main = (): i32 => {
  let inBlock = 0;
  let inCall = 0;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    inBlock += handle(readFileSync("package.json"));
    inCall += pass("package.json");
  }
  console.log(inBlock > 0 && inBlock === inCall ? "same" : "differ");
  return 0;
};
