// A `Channel<string>` hands each message over as a copy in the block's memory,
// so the loop variable is the block's although the channel is older than it.
import { Channel, scope } from "nish/threads";

class Box {
  name: string = "old";
  items: string[];

  constructor() {
    this.items = [];
  }
}

const produce = (ch: Channel<string>): i32 => {
  ch.send(`message ${1} from the producer`);
  return 1;
};

export const main = (): i32 => {
  const out: i32[] = [0];
  const older = new Box();
  const ch = new Channel<string>();
  {
    using s = scope();
    s.spawn(produce, ch, out, 0);
  }
  {
    using a = arena();
    const box = new Box();
    for (const message of ch) {
      older.name = message;
      box.items.push(message);
    }
  }
  return older.name.length;
};
