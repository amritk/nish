// The calls that take a member out of an array or a `Map` of the block's, or only
// ask about one. What they answer is as much the block's as what they were asked
// of, so each block may go on storing into it, and its release frees everything:
// 2,000 passes leave the arena where the first one did.
import { getOrInsert, reserve } from "nish/map";

class Row {
  name: string;
  next: Row | null = null;
  tags: string[] = [];

  constructor(name: string) {
    this.name = name;
  }
}

class Sheet {
  rows: Row[] = [];
  spare: Row[] = [];
  byName: Map<string, Row> = new Map<string, Row>();

  add(name: string): void {
    const row = new Row(name);
    this.rows.push(row);
    this.byName.set(name, row);
  }
}

const popped = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  sheet.add(`a ${n}`);
  sheet.add(`b ${n}`);
  if (sheet.rows.length > 0) {
    const row = sheet.rows.pop();
    row.tags.push(`popped ${n}`);
    sheet.spare.push(row);
  }
  return toI32(sheet.rows.length * 10 + sheet.spare.length);
};

const searched = (n: i32): i32 => {
  using a = arena();
  const row = new Row(`a ${n}`);
  row.tags.push(`x ${n}`);
  row.tags.push(`y ${n}`);
  return row.tags.includes(`x ${n}`) ? toI32(row.tags.indexOf(`y ${n}`)) : -1;
};

const asked = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  sheet.add(`a ${n}`);
  return sheet.byName.has(`a ${n}`) ? 1 : 0;
};

const deleted = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  sheet.add(`a ${n}`);
  sheet.byName.delete(`a ${n}`);
  return toI32(sheet.byName.size);
};

const cleared = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  sheet.add(`a ${n}`);
  sheet.byName.clear();
  return toI32(sheet.byName.size);
};

const defaulted = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  sheet.add(`a ${n}`);
  const row = sheet.rows[0].next ?? sheet.rows[0];
  row.tags.push(`tag ${n}`);
  return toI32(sheet.rows[0].tags.length);
};

const routed = (n: i32): i32 => {
  using a = arena();
  const sheet = new Sheet();
  reserve(sheet.byName, 9);
  const row = getOrInsert(sheet.byName, `b ${n}`, new Row(`b ${n}`));
  row.tags.push(`tag ${n}`);
  return toI32(sheet.byName.size * 10 + row.tags.length);
};

const pass = (n: i32): i32 =>
  popped(n) + searched(n) + asked(n) + deleted(n) + cleared(n) + defaulted(n) + routed(n);

export const main = (): i32 => {
  let total = pass(0);
  const before = Arena.mark();
  for (let i = 1; i < 2000; i++) {
    total = total + pass(i);
  }
  console.log(Arena.mark() === before ? "arena unmoved" : "arena grew");
  console.log(`${total}`);
  return 0;
};
