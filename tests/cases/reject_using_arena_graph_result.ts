// What a callee allocates is both stored into `r` and answered, so the answer and
// `r.last` are one object: `kept` enters through the first, and `add` grows it
// through the second.
class Section {
  title: string;
  lines: string[];

  constructor(title: string) {
    this.title = title;
    this.lines = [];
  }

  add(line: string): void {
    this.lines.push(line);
  }
}

class Report {
  sections: Section[];
  last: Section | null = null;

  constructor() {
    this.sections = [];
  }

  start(title: string): Section {
    const s = new Section(title);
    this.last = s;
    return s;
  }
}

export const main = (): i32 => {
  const kept: string[] = [];
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    const s = r.start("a");
    s.lines = kept;
    const t = r.last;
    if (t !== null) {
      t.add(`line ${n}`);
    }
  }
  console.log(`${kept.length}`);
  return 0;
};
