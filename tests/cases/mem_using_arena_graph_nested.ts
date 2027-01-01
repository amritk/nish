// A graph block inside a longer function: the code after it reads the arena at
// the position it had before, so the release happened where the block ends. The
// block also takes the routes a graph is read back by: a loop over the values of
// its own `Map`, a function whose body is one expression, and each `slice`. What
// a loop over an older table reads is older too, so it may leave the block.
class Row {
  name: string;
  cells: i32[];

  constructor(name: string) {
    this.name = name;
    this.cells = [];
  }
}

class Sheet {
  rows: Row[];
  byName: Map<string, Row>;

  constructor() {
    this.rows = [];
    this.byName = new Map<string, Row>();
  }

  add(name: string): void {
    const row = new Row(name);
    this.rows.push(row);
    this.byName.set(name, row);
  }
}

const cellsOf = (row: Row): i32[] => row.cells;

export const main = (): i32 => {
  const names: string[] = [];
  for (const name of ["north", "south", "east"]) {
    names.push(name);
  }
  const known = new Set<string>();
  known.add("north");
  const before = Arena.mark();
  let cells = 0;
  let last = "";
  {
    using a = arena();
    const sheet = new Sheet();
    for (const name of names) {
      sheet.add(name);
    }
    for (const name of known.keys()) {
      last = name;
    }
    for (const row of sheet.byName.values()) {
      row.cells.push(1);
    }
    const all = sheet.rows.slice();
    if (all.length > 1) {
      for (const row of all.slice(1)) {
        cellsOf(row).push(2);
      }
      for (const row of all.slice(0, 1)) {
        cellsOf(row).push(3);
      }
    }
    for (const row of sheet.rows) {
      for (const cell of row.cells) {
        cells = cells + cell;
      }
    }
    console.log(Arena.mark() === before ? "unmoved inside" : "moved inside");
  }
  console.log(Arena.mark() === before ? "released" : "kept");
  console.log(`${cells} cells in ${names.length} rows, ${last} known`);
  return 0;
};
