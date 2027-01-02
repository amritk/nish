// A builtin handed anything but a number, a string or an array of numbers is not
// followed: `spawnSync` takes an array of strings.
import { spawnSync } from "nish:process";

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
    spawnSync(["true"]);
  }
  return 0;
};
