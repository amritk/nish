// One object is stored into two graphs by a callee, so what one graph is given the
// other can reach: `kept` enters through `p`, and `add` grows it through `q`.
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

const share = (a: Report, b: Report): void => {
  const s = new Section("shared");
  a.last = s;
  b.last = s;
};

export const main = (): i32 => {
  const kept: string[] = [];
  const n = 3;
  {
    using a = arena();
    const p = new Report();
    const q = new Report();
    share(p, q);
    const s = p.last;
    if (s !== null) {
      s.lines = kept;
    }
    const t = q.last;
    if (t !== null) {
      t.add(`line ${n}`);
    }
  }
  console.log(`${kept.length}`);
  return 0;
};
