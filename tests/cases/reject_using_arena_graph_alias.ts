// An object older than the block is stored into the graph through a second name for
// it, and a fresh array is then stored into that object through the first name. The
// two names are one object, so the store reaches `kept`.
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
  byTitle: Map<string, Section>;
  last: Section | null = null;

  constructor() {
    this.sections = [];
    this.byTitle = new Map<string, Section>();
  }

  open(title: string): Section {
    const s = new Section(title);
    this.sections.push(s);
    this.byTitle.set(title, s);
    return s;
  }
}

export const main = (): i32 => {
  const kept = new Section("old");
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    const q = r;
    q.last = kept;
    const s = r.last;
    if (s !== null) {
      s.lines = [`line ${n}`];
    }
  }
  console.log(`${kept.lines.length}`);
  return 0;
};
