// The analysis follows neither a `Map`'s `forEach` nor the callback it is
// handed, so the block loses its graph although this arrow keeps nothing.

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
    sheet.byName.forEach((row: Row, name: string): void => {
      console.log(name);
    });
  }
  return 0;
};
