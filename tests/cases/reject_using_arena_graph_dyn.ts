// A method called through a `Dyn` may be any implementer's, and the analysis
// follows none of them, though here each one stores into the graph.
import { Dyn } from "nish:dyn";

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

interface Keeper {
  keep(to: Report, s: Section): void;
}

class KeepLast implements Keeper {
  count: i32 = 0;

  keep(to: Report, s: Section): void {
    to.last = s;
  }
}

class KeepAll implements Keeper {
  count: i32 = 0;

  keep(to: Report, s: Section): void {
    to.sections.push(s);
  }
}

export const main = (): i32 => {
  const keeper: Dyn<Keeper> = process.argv.length > 1 ? new KeepLast() : new KeepAll();
  {
    using a = arena();
    const r = new Report();
    keeper.keep(r, new Section("a"));
    console.log(`${r.sections.length}`);
  }
  return 0;
};
