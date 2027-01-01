// A member of the graph leaves through a function that stores its argument: `keep`
// stores into `into`, which the caller passes an object older than the block.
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

const keep = (into: Report, s: Section): void => {
  into.last = s;
};

export const main = (): i32 => {
  const kept = new Report();
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    keep(kept, r.open(`a ${n}`));
  }
  console.log(`${kept.last === null ? 0 : 1}`);
  return 0;
};
