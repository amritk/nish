// A callee that answers one of its arguments may answer the one older than the
// block, so a store into its result may be a store into `kept`.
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

const pick = (a: Section, b: Section, first: boolean): Section => (first ? a : b);

export const main = (): i32 => {
  const kept = new Section("old");
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    pick(r.open("a"), kept, n > 5).add(`line ${n}`);
  }
  console.log(`${kept.lines.length}`);
  return 0;
};
