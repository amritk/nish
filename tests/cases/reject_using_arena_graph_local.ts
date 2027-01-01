// A member of a graph made inside a `using` arena block leaves through a `let`
// declared outside the block: here the array a member holds, not the member.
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
  let kept: string[] = [];
  const n = 3;
  {
    using a = arena();
    const r = new Report();
    const s = r.open("a");
    s.add(`line ${n}`);
    kept = s.lines;
  }
  console.log(`${kept.length}`);
  return 0;
};
