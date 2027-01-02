// `pass` reads the file itself and can store it nowhere, but it returns the text:
// the twin of `mem_using_arena_payload_confined` that answers a string.
const text = (r: Result<string, i32>): string => (r.isErr() ? "" : r.value);
const pass = (path: string): string => text(readFileSync(path));

export const main = (): i32 => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    last = pass("package.json");
  }
  console.log(last);
  return 0;
};
