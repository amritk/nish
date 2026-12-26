// Two rows in one array: what one slot reads, the other may, so their cells are one array.
interface P {
  a: i32;
}
interface Row {
  cells: P[];
}

export const main = (): i32 => {
  const cells: P[] = [{ a: 1 }];
  const head: Row = { cells: cells };
  const none: P[] = [];
  const body: Row = { cells: none };
  const rows: Row[] = [];
  rows.push(head);
  rows.push(body);
  const more: P = { a: 2 };
  const r = head.cells[0];
  body.cells.push(more);
  return r.a;
};
