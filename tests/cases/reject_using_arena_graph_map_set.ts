// A `Map` older than the block is filled with a member of the graph. `set` also
// grows the map's own tables, which the release would free under it.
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
  const kept = new Map<string, Section>();
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    kept.set("a", r.open(`a ${n}`));
  }
  console.log(`${kept.size}`);
  return 0;
};
