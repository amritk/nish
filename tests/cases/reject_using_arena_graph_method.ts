// A method that stores what it makes into `this` is followed to the object it is
// called on: on one the block made it is admitted, and on `kept`, which is older
// than the block, it is refused.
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
    kept.open(r.open(`a ${n}`).title);
  }
  console.log(`${kept.sections.length}`);
  return 0;
};
