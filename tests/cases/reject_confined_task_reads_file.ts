// A thread task cannot read a file, so no `Result` from the runtime is made on a
// worker and sent out through a channel whose class shows only a number.
import { Channel, scope } from "nish/threads";

class Source {
  out: Channel<string>;
  path: string;
  constructor(out: Channel<string>, path: string) {
    this.out = out;
    this.path = path;
  }
}

const produce = (s: Source): i32 => {
  const r = readFileSync(s.path);
  if (r.isErr()) {
    return 0;
  }
  s.out.send(r.value);
  return 1;
};

export const main = (): i32 => {
  const c = new Channel<string>();
  const out: i32[] = [0];
  {
    using s = scope();
    s.spawn(produce, new Source(c, "package.json"), out, 0);
  }
  return out[0];
};
