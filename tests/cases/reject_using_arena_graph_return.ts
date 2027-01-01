// A member of the graph is handed back by `return` past the end of the block.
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

const build = (n: i32): string[] => {
  using a = arena();
  const r = new Report();
  const s = r.open("a");
  s.add(`line ${n}`);
  return s.lines;
};

export const main = (): i32 => {
  console.log(build(3)[0]);
  return 0;
};
