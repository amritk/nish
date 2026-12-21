// `nish/net/url`'s encoders. Four groups of checks:
//
// - **Every byte**, 0x00 to 0xFF, in each of the three sets, alone and as one
//   256-byte run, against `vectors.ts`: Node's encodeURIComponent and
//   URLSearchParams, and the URL Standard's list for a path segment.
// - **Round trips**: `percentDecode` gives every encoded byte back, and
//   `urlDecode` reads each pair out of a form body.
// - **Whole strings**, one to four UTF-8 bytes a character, against Node.
// - **Every refusal**, each checked to have written nothing.
import { Suite } from "nish/testing";
import {
  FormWriter,
  percentDecode,
  percentEncode,
  percentEncodedLength,
  URL_DECODE_ALLOW_NUL,
  URL_DECODE_ERR_SPACE,
  URL_DECODE_ERR_WINDOW,
  URL_DECODE_FORM,
  URL_DECODE_LENIENT,
  URL_ENCODE_COMPONENT,
  URL_ENCODE_ERR_SET,
  URL_ENCODE_FORM,
  URL_ENCODE_PATH_SEGMENT,
  URL_QUERY_END,
  URL_QUERY_PAIR,
  urlDecode,
  UrlQuery,
  UrlQueryLimits,
} from "nish/net/url";
import {
  componentTable,
  formBodies,
  forms,
  formsUtf8,
  formTable,
  segmentTable,
  texts,
  textsComponent,
  textsForm,
  textsUtf8,
} from "./vectors.ts";

const MAX_I32: i32 = 2147483647;

const nibble = (c: i32): i32 => (c >= 97 ? c - 87 : c - 48);

/** The bytes `hex` spells. */
const unhex = (hex: string): u8[] => {
  const out: u8[] = new Array<u8>(toI32(hex.length) / 2);
  for (let i: i32 = 0; i < toI32(out.length); i++) {
    out[i] = toU8(nibble(toI32(hex.charCodeAt(2 * i))) * 16 + nibble(toI32(hex.charCodeAt(2 * i + 1))));
  }
  return out;
};

const textOf = (b: u8[]): string => String.fromBytes(b, 0, toI32(b.length));

/** A line of `formsUtf8` as strings of bytes, which is what `urlDecode` answers on Node too. */
const textsOf = (line: string): string[] => {
  const out: string[] = [];
  let start: i32 = 0;
  for (let i: i32 = 0; i < toI32(line.length); i++) {
    if (line.charCodeAt(i) === 44) {
      out.push(textOf(unhex(line.slice(start, i))));
      start = i + 1;
    }
  }
  return out;
};

/** `src` encoded with `set` into an array of exactly the length asked for. */
const encoded = (src: u8[], set: i32): string => {
  const n: i32 = toI32(src.length);
  const out: u8[] = new Array<u8>(percentEncodedLength(src, 0, n, set));
  const wrote: i32 = percentEncode(src, 0, n, out, 0, set);
  return wrote === toI32(out.length) ? textOf(out) : `wrote ${wrote} of ${toI32(out.length)}`;
};

/** Whether encoding `src` with `set` and decoding it again gives `src`. */
const comesBack = (src: u8[], set: i32): boolean => {
  const n: i32 = toI32(src.length);
  const wire: u8[] = new Array<u8>(percentEncodedLength(src, 0, n, set));
  percentEncode(src, 0, n, wire, 0, set);
  const back: u8[] = new Array<u8>(n);
  const flags: i32 = URL_DECODE_ALLOW_NUL + (set === URL_ENCODE_FORM ? URL_DECODE_FORM : 0);
  if (percentDecode(wire, 0, toI32(wire.length), back, 0, flags) !== n) {
    return false;
  }
  for (let i: i32 = 0; i < n; i++) {
    if (back[i] !== src[i]) {
      return false;
    }
  }
  return true;
};

/** The pairs of the form body `body`, a name and then its value, decoded. */
const pairsOf = (body: u8[]): string[] => {
  const got: string[] = [];
  const q: UrlQuery = new UrlQuery(new UrlQueryLimits());
  q.reset(body, 0, toI32(body.length));
  const text: string = textOf(body);
  let kind: i32 = q.next();
  while (kind === URL_QUERY_PAIR) {
    const name: string | null = urlDecode(text.slice(q.keyStart, q.keyStart + q.keyLength), URL_DECODE_FORM);
    const value: string | null = urlDecode(text.slice(q.valueStart, q.valueStart + q.valueLength), URL_DECODE_FORM);
    got.push(name === null ? "(refused)" : name);
    got.push(value === null ? "(refused)" : value);
    kind = q.next();
  }
  if (kind !== URL_QUERY_END) {
    got.push(`ended with ${kind}`);
  }
  return got;
};

const writerOf = (pairs: string[]): FormWriter => {
  const f: FormWriter = new FormWriter();
  for (let i: i32 = 0; i + 1 < toI32(pairs.length); i += 2) {
    f.add(pairs[i], pairs[i + 1]);
  }
  return f;
};

/** The three sets, against every byte. */
const everyByte = (t: Suite, name: string, set: i32, want: string[]): void => {
  const all: u8[] = new Array<u8>(256);
  let wrong: string = "";
  let run: string = "";
  for (let b: i32 = 0; b < 256; b++) {
    all[b] = toU8(b);
    const one: u8[] = [toU8(b)];
    if (encoded(one, set) !== want[b]) {
      wrong = `${wrong} ${b}`;
    }
    run = `${run}${want[b]}`;
  }
  t.eqStr(`${name}: each byte alone, the wrong ones`, wrong, "");
  t.eqStr(`${name}: all 256 bytes in one call`, encoded(all, set), run);
  t.ok(`${name}: percentDecode gives all 256 bytes back`, comesBack(all, set));
};

/**
 * That a call is refused with `code`, by both functions where `sized`, and
 * that `out` is as it was.
 */
const refused = (t: Suite, name: string, off: i32, len: i32, room: i32, at: i32, set: i32, code: i32, sized: boolean): void => {
  const src: u8[] = [97, 32, 98, 38];
  const out: u8[] = new Array<u8>(room);
  for (let i: i32 = 0; i < room; i++) {
    out[i] = 0xaa;
  }
  t.eqI32(`refused: ${name}`, percentEncode(src, off, len, out, at, set), code);
  let touched: i32 = 0;
  for (let i: i32 = 0; i < room; i++) {
    if (toI32(out[i]) !== 0xaa) {
      touched += 1;
    }
  }
  t.eqI32(`refused: ${name}, bytes written`, touched, 0);
  if (sized) {
    t.eqI32(`refused: ${name}, by percentEncodedLength`, percentEncodedLength(src, off, len, set), code);
  }
};

export const main = (): i32 => {
  const t: Suite = new Suite("net_url_encode");

  everyByte(t, "component", URL_ENCODE_COMPONENT, componentTable());
  everyByte(t, "path segment", URL_ENCODE_PATH_SEGMENT, segmentTable());
  everyByte(t, "form", URL_ENCODE_FORM, formTable());

  const hexes: string[] = textsUtf8();
  const asComponent: string[] = textsComponent();
  const asForm: string[] = textsForm();
  const strings: string[] = texts();
  for (let i: i32 = 0; i < toI32(hexes.length); i++) {
    const src: u8[] = unhex(hexes[i]);
    t.eqStr(`text ${i} as encodeURIComponent writes it`, encoded(src, URL_ENCODE_COMPONENT), asComponent[i]);
    t.eqStr(`text ${i} as URLSearchParams writes it`, encoded(src, URL_ENCODE_FORM), asForm[i]);
    t.eqStr(`text ${i} as a FormWriter's name and value`, textOf(writerOf([strings[i], strings[i]]).finish()), `${asForm[i]}=${asForm[i]}`);
    t.ok(
      `text ${i} comes back from each set`,
      comesBack(src, URL_ENCODE_COMPONENT) && comesBack(src, URL_ENCODE_PATH_SEGMENT) && comesBack(src, URL_ENCODE_FORM),
    );
  }

  const lists: string[][] = forms();
  const asUtf8: string[] = formsUtf8();
  const bodies: string[] = formBodies();
  for (let i: i32 = 0; i < toI32(lists.length); i++) {
    const f: FormWriter = writerOf(lists[i]);
    const body: u8[] = f.finish();
    t.eqStr(`form ${i} as URLSearchParams writes it`, textOf(body), bodies[i]);
    t.eqLines(`form ${i} read back by UrlQuery and urlDecode`, pairsOf(body), textsOf(asUtf8[i]));
  }
  const again: FormWriter = writerOf(["a", "1"]);
  again.finish();
  again.add("b", "2");
  t.eqStr("finish keeps the pairs for a later call", textOf(again.finish()), "a=1&b=2");

  // The window and `at` are honoured: only `src[1, 3)` is read, and only
  // `out[2, 6)` is written.
  const src: u8[] = [63, 38, 97, 63];
  const out: u8[] = [46, 46, 46, 46, 46, 46, 46, 46];
  t.eqI32("a window in the middle of both arrays", percentEncode(src, 1, 2, out, 2, URL_ENCODE_COMPONENT), 4);
  t.eqStr("a window in the middle of both arrays, what it wrote", textOf(out), "..%26a..");
  t.eqI32("an empty window at the end of src, and at === out.length", percentEncode(src, 4, 0, out, 8, URL_ENCODE_FORM), 0);

  refused(t, "off below 0", -1, 1, 16, 0, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, true);
  refused(t, "len below 0", 0, -1, 16, 0, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, true);
  refused(t, "len past the end of src", 1, 4, 16, 0, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, true);
  refused(t, "off + len past 2147483647", 1, MAX_I32, 16, 0, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, true);
  refused(t, "at below 0", 0, 4, 16, -1, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, false);
  refused(t, "at past the end of out", 0, 0, 16, 17, URL_ENCODE_FORM, URL_DECODE_ERR_WINDOW, false);
  refused(t, "one byte too little room", 0, 4, 7, 0, URL_ENCODE_COMPONENT, URL_DECODE_ERR_SPACE, false);
  refused(t, "one byte too little room after at", 0, 4, 16, 11, URL_ENCODE_FORM, URL_DECODE_ERR_SPACE, false);
  refused(t, "set 0", 0, 4, 16, 0, 0, URL_ENCODE_ERR_SET, true);
  refused(t, "two sets summed", 0, 4, 16, 0, URL_ENCODE_COMPONENT + URL_ENCODE_FORM, URL_ENCODE_ERR_SET, true);
  refused(t, "URL_DECODE_FORM as the set", 0, 4, 16, 0, URL_DECODE_FORM, URL_ENCODE_ERR_SET, true);
  refused(t, "URL_DECODE_LENIENT as the set", 0, 4, 16, 0, URL_DECODE_LENIENT, URL_ENCODE_ERR_SET, true);
  refused(t, "URL_DECODE_ALLOW_NUL as the set", 0, 4, 16, 0, URL_DECODE_ALLOW_NUL, URL_ENCODE_ERR_SET, true);
  refused(t, "an unknown set before a bad window", -1, 4, 16, -1, 3, URL_ENCODE_ERR_SET, true);
  return t.done();
};
