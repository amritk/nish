// A call through a function value may run any function of its type, and the
// analysis follows none of them, though here each one stores into the graph.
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
}

type Keep = (to: Report, s: Section) => void;

const keepLast = (to: Report, s: Section): void => {
  to.last = s;
};

const keepAll = (to: Report, s: Section): void => {
  to.sections.push(s);
};

export const main = (): i32 => {
  const keeps: Keep[] = [];
  keeps.push(keepLast);
  keeps.push(keepAll);
  {
    using a = arena();
    const r = new Report();
    for (const keep of keeps) {
      keep(r, new Section("a"));
    }
    console.log(`${r.sections.length}`);
  }
  return 0;
};
