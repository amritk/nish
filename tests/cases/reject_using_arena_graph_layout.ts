// An instance of a `declare class` is laid out as C lays it out, and the analysis
// does not follow what its bytes may point at.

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

declare class Point {
  x: i32;
}

export const main = (): i32 => {
  const n = process.argv.length;
  {
    using a = arena();
    const sheet = new Sheet();
    sheet.add(`a ${n}`);
    const point = new Point();
    point.x = 1;
  }
  return 0;
};
