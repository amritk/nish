// `Holder` is the block's, but it holds the older `Sink`, so the holder counts as
// older itself and a fresh string may not go into an array read out of it.
class Sink {
  lines: string[] = [];

  add(line: string): void {
    this.lines.push(`${line}!`);
  }
}

class Holder {
  sink: Sink;
  own: string[] = [];

  constructor(sink: Sink) {
    this.sink = sink;
  }
}

export const main = (): i32 => {
  const sink = new Sink();
  for (let i: i32 = 0; i < 2; i++) {
    using a = arena();
    const holder = new Holder(sink);
    holder.own.push(`${i}`);
  }
  return sink.lines.length;
};
