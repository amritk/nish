// A member of a graph made inside a `using` arena block leaves through a `push`
// onto an array older than the block. `s` is read out of the graph's own array by
// a `for...of`, so it is as much a member as the object that holds it.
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
  const kept: Section[] = [];
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    r.open(`a ${n}`);
    for (const s of r.sections) {
      kept.push(s);
    }
  }
  console.log(`${kept.length}`);
  return 0;
};
