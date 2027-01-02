// `Doc` and `Soft` read from a table. Every place is counted by hand: the
// two-word slots in declaration order, then the flags, then the one-word
// slots.
import { AT_ROOT, View, quoted } from "./view";

/** The texts `Doc` and `Soft` number: string defaults, `0` and `null`. */
export const docTexts = (): string[] => ["text", "", "in", "0", "null", "null"];
export const softTexts = (): string[] => ["text", "in", "0"];

/** Where a `Doc`'s record holds the row of its `mi`. */
export const MI_AT: i32 = 32;

export const inner = (v: View, row: i32): string => `{${v.word(row + 2)} ${v.quoted(row)}}`;

const innerOrNull = (v: View, row: i32): string => (row === 0 ? "null" : inner(v, row));

/** Where item `i` of a list of two-word items starts: past the count and the unused word. */
const wide = (row: i32, i: i32): i32 => row + 2 + i * 2;

const strings = (v: View, row: i32): string => {
  let out = "[";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.quoted(wide(row, i))}`;
  }
  return `${out}]`;
};

const i32s = (v: View, row: i32): string => {
  let out = "[";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.word(row + 1 + i)}`;
  }
  return `${out}]`;
};

const f64s = (v: View, row: i32): string => {
  let out = "[";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.f64(wide(row, i))}`;
  }
  return `${out}]`;
};

const inners = (v: View, row: i32): string => {
  let out = "[";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${inner(v, v.word(row + 1 + i))}`;
  }
  return `${out}]`;
};

/** The variants count in the order the compiler numbered their classes: `Open`, then `Close`. */
export const event = (v: View, row: i32): string => {
  const record = v.word(row + 1);
  return v.word(row) === 0 ? `open ${v.quoted(record)}` : `close ${v.word(record)}`;
};

/** `One`, then `Many`. */
const names = (v: View, row: i32): string => {
  if (row === 0) {
    return "null";
  }
  const record = v.word(row + 1);
  return v.word(row) === 0
    ? `one ${v.quoted(record)}`
    : `many ${strings(v, v.word(record))}`;
};

const i32Map = (v: View, row: i32): string => {
  let out = "{";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.quoted(row + 2 + i * 3)}=${v.word(row + 4 + i * 3)}`;
  }
  return `${out}}`;
};

const textMap = (v: View, row: i32): string => {
  let out = "{";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.quoted(row + 2 + i * 4)}=${v.quoted(row + 4 + i * 4)}`;
  }
  return `${out}}`;
};

const innerMap = (v: View, row: i32): string => {
  let out = "{";
  for (let i: i32 = 0; i < v.word(row); i += 1) {
    out = `${out} ${v.quoted(row + 2 + i * 3)}=${inner(v, v.word(row + 4 + i * 3))}`;
  }
  return `${out}}`;
};

export const docTable = (v: View): string => {
  const at = v.word(AT_ROOT);
  const ones = at + 17;
  const u32s: string[] = [];
  const xu = v.word(ones + 5);
  for (let i: i32 = 0; i < v.word(xu); i += 1) {
    u32s.push(` ${v.u32(xu + 1 + i)}`);
  }
  const flags: string[] = [];
  const xb = v.word(ones + 6);
  for (let i: i32 = 0; i < v.word(xb); i += 1) {
    flags.push(` ${v.word(xb + 1 + i) === 1}`);
  }
  const longs: string[] = [];
  const xl = v.word(ones + 7);
  for (let i: i32 = 0; i < v.word(xl); i += 1) {
    longs.push(` ${v.i64(wide(xl, i))}`);
  }
  const wides: string[] = [];
  const xq = v.word(ones + 8);
  for (let i: i32 = 0; i < v.word(xq); i += 1) {
    wides.push(` ${v.u64(wide(xq, i))}`);
  }
  const mb = v.word(ones + 16);
  let booleans = "{";
  for (let i: i32 = 0; i < v.word(mb); i += 1) {
    booleans = `${booleans} ${v.quoted(mb + 2 + i * 3)}=${v.word(mb + 4 + i * 3) === 1}`;
  }
  const mf = v.word(ones + 17);
  let floats = "{";
  for (let i: i32 = 0; i < v.word(mf); i += 1) {
    floats = `${floats} ${v.quoted(mf + 2 + i * 4)}=${v.f64(mf + 4 + i * 4)}`;
  }
  const evs = v.word(ones + 22);
  let events = "[";
  for (let i: i32 = 0; i < v.word(evs); i += 1) {
    events = `${events} ${event(v, v.word(evs + 1 + i))}`;
  }
  const xz = v.word(ones + 11);
  const mz = v.word(ones + 20);
  const parts: string[] = [
    `a=${v.word(ones)} b=${v.u32(ones + 1)} c=${v.i64(at)} hasC=${v.flag(at + 16, 0)}`,
    `d=${v.u64(at + 2)} e=${v.f64(at + 4)} f=${v.flag(at + 16, 1)}`,
    `s=${v.quoted(at + 6)} t=${v.nullable(at + 8)} tn=${v.nullable(at + 10)}`,
    `inner=${inner(v, v.word(ones + 2))} link=${innerOrNull(v, v.word(ones + 3))}`,
    `num=${v.quoted(at + 12)} raw=${v.quoted(at + 14)}`,
    `xi=${i32s(v, v.word(ones + 4))} xu=[${u32s.join("")}] xb=[${flags.join("")}]`,
    `xl=[${longs.join("")}] xq=[${wides.join("")}] xf=${f64s(v, v.word(ones + 9))}`,
    `xs=${strings(v, v.word(ones + 10))} xz=${xz === 0 ? "null" : strings(v, xz)} hasXz=${v.flag(at + 16, 2)}`,
    `ins=${inners(v, v.word(ones + 12))} tone=${v.word(ones + 13)} tones=${i32s(v, v.word(ones + 14))}`,
    `mi=${i32Map(v, v.word(ones + 15))} mb=${booleans}} mf=${floats}}`,
    `ms=${textMap(v, v.word(ones + 18))} mc=${innerMap(v, v.word(ones + 19))}`,
    `mz=${mz === 0 ? "null" : i32Map(v, mz)} ev=${event(v, v.word(ones + 21))} evs=${events}]`,
    `names=${names(v, v.word(ones + 23))} extra=${textMap(v, v.word(ones + 24))}`,
  ];
  return parts.join("\n  ");
};

const softInner = (v: View, row: i32): string => (row === 0 ? "null" : inner(v, row));

export const softTable = (v: View): string => {
  const at = v.word(AT_ROOT);
  const ones = at + 15;
  const parts: string[] = [
    `a=${v.word(ones)} hasA=${v.flag(at + 14, 0)} b=${v.u32(ones + 1)} c=${v.i64(at)}`,
    `d=${v.u64(at + 2)} e=${v.f64(at + 4)} f=${v.flag(at + 14, 1)}`,
    `s=${v.quoted(at + 6)} t=${v.nullable(at + 8)}`,
    `inner=${softInner(v, v.word(ones + 2))} link=${softInner(v, v.word(ones + 3))}`,
    `num=${v.quoted(at + 10)} raw=${v.nullable(at + 12)}`,
    `xi=${i32s(v, v.word(ones + 4))} xs=${strings(v, v.word(ones + 5))} xf=${f64s(v, v.word(ones + 6))}`,
    `ins=${inners(v, v.word(ones + 7))} tone=${v.word(ones + 8)} tones=${i32s(v, v.word(ones + 9))}`,
    `mi=${i32Map(v, v.word(ones + 10))} ms=${textMap(v, v.word(ones + 11))} mc=${innerMap(v, v.word(ones + 12))}`,
  ];
  return parts.join("\n  ");
};

/** `s`, or `null` in quotes' place. */
export const quotedOrNull = (s: string | null): string => (s === null ? "null" : quoted(s));
