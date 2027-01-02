// A builtin of `nish:async` runs beside the program's other tasks, which the
// analysis does not follow, whatever it answers.
import { cancelled } from "nish:async";

class Row {
  tags: string[] = [];
}

class Sheet {
  rows: Row[] = [];
  byName: Map<string, Row> = new Map<string, Row>();

  add(name: string): void {
    const row = new Row();
    this.rows.push(row);
    this.byName.set(name, row);
  }
}

export const main = (): i32 => {
  const n = process.argv.length;
  {
    using a = arena();
    const sheet = new Sheet();
    sheet.add(`a ${n}`);
    if (cancelled()) {
      sheet.add("cancelled");
    }
  }
  return 0;
};
