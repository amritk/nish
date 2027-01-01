// An object graph made inside a `using a = arena()` block belongs to the block:
// a constructor that fills its fields with a new array and a new `Map`, a method
// that stores a new object into them, and a method that pushes onto that
// object's array all store into memory the block itself made, so the release
// frees the graph whole. The file is written before the block ends, and the
// arena stands at the same position after 2,000 more of them.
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
  latest: Section | null = null;

  constructor() {
    this.sections = [];
    this.byTitle = new Map<string, Section>();
  }

  open(title: string): Section {
    const made = new Section(title);
    this.sections.push(made);
    this.byTitle.set(title, made);
    this.latest = made;
    return made;
  }

  // A call on `this` is followed into `open`, and what it answers into `add`.
  note(title: string, line: string): void {
    this.open(title).add(line);
  }

  text(): string {
    const out: string[] = [];
    for (const section of this.sections) {
      out.push(section.title);
      for (const line of section.lines) {
        out.push(line);
      }
    }
    return out.join("\n");
  }
}

const writeReport = (path: string, n: i32): boolean => {
  using a = arena();
  const report = new Report();
  const head = report.open("head");
  head.add(`report ${n}`);
  report.note("body", `line ${n}`);
  const body = report.byTitle.get("body");
  if (body !== undefined) {
    body.add(`last line ${n}`);
  }
  return writeFileSync(path, report.text()).isOk();
};

export const main = (): i32 => {
  const path = "build/test/mem_using_arena_graph.txt";
  // An arena nothing has allocated from has no position yet: the first report
  // gives it one.
  let written = writeReport(path, 0) ? 1 : 0;
  const before = Arena.mark();
  for (let i = 1; i <= 2000; i++) {
    if (writeReport(path, i)) {
      written = written + 1;
    }
  }
  console.log(Arena.mark() === before ? "unmoved" : "moved");
  console.log(`${written}`);
  const text = readFileSync(path).unwrapOr("");
  console.log(text);
  return unlinkSync(path).isOk() ? 0 : 1;
};
