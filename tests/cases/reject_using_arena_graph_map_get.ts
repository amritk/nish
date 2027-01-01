// What a `Map` in the graph answers is a member of the graph, so handing it to an
// object older than the block is refused like the value that was filed.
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
  const kept = new Report();
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    r.open(`a ${n}`);
    const s = r.byTitle.get("a 3");
    if (s !== undefined) {
      kept.last = s;
    }
  }
  console.log(`${kept.last === null ? 0 : 1}`);
  return 0;
};
