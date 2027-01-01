// The holder is the block's and its constructor is never written, but its field
// initialiser runs one that reads `process.argv`, an array older than the block,
// so the push would grow the program's own arguments into the block's memory.
class Grab {
  args: string[];

  constructor() {
    this.args = process.argv;
  }
}

class Wrap {
  grab: Grab = new Grab();
}

class Holder {
  inner: Wrap = new Wrap();
}

export const main = (): i32 => {
  const n = process.argv.length;
  {
    using a = arena();
    const holder = new Holder();
    holder.inner.grab.args.push(`fresh ${n}`);
  }
  return process.argv.length;
};
