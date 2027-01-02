// `step` can hold no string, as far as its parameter's type shows. A `Note` has a
// field for one, so a write through `Count` to a field only `Note` has must not compile.
interface Count {
  n: i32;
}

class Note implements Count {
  n: i32 = 0;
  text: string = "none";
}

const step = (c: Count, path: string): i32 => {
  const r = readFileSync(path);
  if (r.isErr()) {
    return 0;
  }
  c.text = r.value;
  return 1;
};

export const main = (): i32 => {
  const note = new Note();
  return step(note, "package.json") + note.text.length;
};
