// A member of a graph made inside a `using` arena block leaves through an element
// of an array older than the block.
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
  const kept: Section[] = [new Section("old")];
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    kept[0] = r.open(`a ${n}`);
  }
  console.log(`${kept[0].lines.length}`);
  return 0;
};
