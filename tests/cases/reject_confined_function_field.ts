// A function value in a field would let `step` reach what the arrow captured
// through a parameter whose type names only a number.
class Box {
  text: string = "none";
}

class Hook {
  n: i32 = 0;
  save: (text: string) => void;
  constructor(save: (text: string) => void) {
    this.save = save;
  }
}

const step = (hook: Hook, path: string): i32 => {
  const r = readFileSync(path);
  if (r.isErr()) {
    return 0;
  }
  hook.save(r.value);
  return 1;
};

export const main = (): i32 => {
  const box = new Box();
  const hook = new Hook((text: string): void => {
    box.text = text;
  });
  return step(hook, "package.json") + box.text.length;
};
