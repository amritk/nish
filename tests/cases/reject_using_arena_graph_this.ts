// A constructor lets `this` leave: it links the new object into `head`, which is
// older than the block, so the object itself is what would dangle.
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

class Link {
  next: Link | null = null;
  text: string[];

  constructor(head: Link | null, text: string) {
    this.text = [text];
    if (head !== null) {
      head.next = this;
    }
  }
}

export const main = (): i32 => {
  const kept = new Link(null, "old");
  const n = 3;
  {
    using a = arena();
    const made = new Link(kept, `new ${n}`);
    console.log(made.text[0]);
  }
  console.log(`${kept.next === null ? 0 : 1}`);
  return 0;
};
