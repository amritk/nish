// An `async` callee's frame is made by the compiler, and the analysis does not
// follow it, though here it stores only into the graph.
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

const fill = async (to: Report, s: Section): Promise<void> => {
  to.last = s;
};

export const main = async (): Promise<void> => {
  {
    using a = arena();
    const r = new Report();
    await fill(r, new Section("a"));
    console.log(`${r.last === null}`);
  }
};
