// A member of the graph is handed to a function value, which is not followed: the
// closure stores it into `kept`, which is older than the block.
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

const each = (r: Report, f: (s: Section) => void): void => {
  for (const s of r.sections) {
    f(s);
  }
};

export const main = (): i32 => {
  const kept = new Report();
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    r.open(`a ${n}`);
    each(r, (s) => {
      kept.last = s;
    });
  }
  console.log(`${kept.last === null ? 0 : 1}`);
  return 0;
};
