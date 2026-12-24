// `base64StdPadEncodeRange` and `base64StdPadDecodeRange` in the middle of a
// buffer: what they write, that they write nowhere else, and the ranges and
// texts they answer -1 for. The `strict` marker compiles the case with panics
// denied, which is what the two functions are for.
import { base64StdPadDecodeRange, base64StdPadEncodeRange } from "nish/crypto/base64url";
import { Suite } from "nish/testing";

const bytesOf = (text: string): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    out.push(toU8(text.charCodeAt(i)));
  }
  return out;
};

/** `size` dots, so that a byte written where it should not be shows. */
const dots = (size: i32): u8[] => {
  const out: u8[] = [];
  for (let i: i32 = 0; i < size; i++) {
    out.push(46);
  }
  return out;
};

const textOf = (bytes: u8[]): string => String.fromBytes(bytes, 0, bytes.length);

/** What an encode answers and leaves in a buffer of `size` dots. */
const encoded = (data: string, start: i32, length: i32, size: i32, at: i32): string => {
  const out: u8[] = dots(size);
  const end: i32 = base64StdPadEncodeRange(bytesOf(data), start, length, out, at);
  return `${end} ${textOf(out)}`;
};

/** What a decode answers and leaves in a buffer of `size` dots. */
const decoded = (text: string, start: i32, length: i32, size: i32, at: i32): string => {
  const out: u8[] = dots(size);
  const end: i32 = base64StdPadDecodeRange(bytesOf(text), start, length, out, at);
  return `${end} ${textOf(out)}`;
};

export const main = (): i32 => {
  const t = new Suite("base64 byte ranges");
  // RFC 4648 section 10, each from inside `<foobar>` to inside the dots.
  t.eqStr("encode nothing", encoded("<foobar>", 1, 0, 4, 2), "2 ....");
  t.eqStr("encode f", encoded("<foobar>", 1, 1, 7, 2), "6 ..Zg==.");
  t.eqStr("encode fo", encoded("<foobar>", 1, 2, 7, 2), "6 ..Zm8=.");
  t.eqStr("encode foo", encoded("<foobar>", 1, 3, 7, 2), "6 ..Zm9v.");
  t.eqStr("encode foobar, to the last byte", encoded("<foobar>", 1, 6, 10, 2), "10 ..Zm9vYmFy");
  t.eqStr("encode no room", encoded("<foobar>", 1, 6, 9, 2), "-1 .........");
  t.eqStr("encode past the data", encoded("<foobar>", 3, 6, 20, 0), "-1 ....................");
  t.eqStr("encode from below 0", encoded("foo", -1, 1, 4, 0), "-1 ....");
  t.eqStr("encode a length below 0", encoded("foo", 1, -1, 4, 0), "-1 ....");
  t.eqStr("encode to below 0", encoded("foo", 0, 3, 8, -1), "-1 ........");
  t.eqStr("encode to past the end", encoded("foo", 0, 0, 4, 5), "-1 ....");
  t.eqStr("encode the largest numbers", encoded("foo", 2147483647, 2147483647, 4, 2147483647), "-1 ....");
  t.eqStr("encode the smallest numbers", encoded("foo", -2147483648, -2147483648, 4, -2147483648), "-1 ....");

  t.eqStr("decode nothing", decoded("<Zm9v>", 1, 0, 4, 2), "2 ....");
  t.eqStr("decode f", decoded("<Zg==>", 1, 4, 5, 2), "3 ..f..");
  t.eqStr("decode fo", decoded("<Zm8=>", 1, 4, 5, 2), "4 ..fo.");
  t.eqStr("decode foo, to the last byte", decoded("<Zm9v>", 1, 4, 5, 2), "5 ..foo");
  t.eqStr("decode no room", decoded("<Zm9v>", 1, 4, 4, 2), "-1 ....");
  t.eqStr("decode past the text", decoded("<Zm9v>", 3, 4, 9, 0), "-1 .........");
  t.eqStr("decode a start past the text", decoded("Zm9v", 5, 0, 4, 0), "-1 ....");
  t.eqStr("decode not a multiple of four", decoded("<Zm9v>", 1, 3, 9, 0), "-1 .........");
  t.eqStr("decode from below 0", decoded("Zm9v", -4, 4, 4, 0), "-1 ....");
  t.eqStr("decode a length below 0", decoded("Zm9v", 4, -4, 4, 0), "-1 ....");
  t.eqStr("decode to below 0", decoded("Zm9v", 0, 4, 4, -1), "-1 ....");
  t.eqStr("decode to past the end", decoded("Zm9v", 0, 0, 4, 5), "-1 ....");
  t.eqStr("decode the largest numbers", decoded("Zm9v", 2147483647, 2147483644, 4, 2147483647), "-1 ....");
  t.eqStr("decode the smallest numbers", decoded("Zm9v", -2147483648, -2147483648, 4, -2147483648), "-1 ....");
  // Refused once every character was read, so only the answer is looked at.
  for (const text of ["Zm9", "Zm_v", "Zm-v", "Zm v", "Zm\n9", "Zg=a", "Z===", "====", "=Zg=", "Zh==", "Zm9="]) {
    t.eqI32(`decode ${text}`, base64StdPadDecodeRange(bytesOf(text), 0, toI32(text.length), dots(9), 0), -1);
  }

  // Every byte value in every place of a group, there and back.
  let allSame: boolean = true;
  for (let b: i32 = 0; b < 256; b++) {
    for (let size: i32 = 1; size <= 3; size++) {
      const data: u8[] = [toU8(b), toU8(255 - b), toU8(b ^ 90)];
      const text: u8[] = dots(4);
      const back: u8[] = [0, 0, 0];
      const there: i32 = base64StdPadEncodeRange(data, 3 - size, size, text, 0);
      const again: i32 = base64StdPadDecodeRange(text, 0, 4, back, 3 - size);
      let same: boolean = there === 4 && again === 3;
      for (let i: i32 = 3 - size; i >= 0 && i < toI32(data.length) && i < toI32(back.length); i++) {
        same = same && data[i] === back[i];
      }
      allSame = allSame && same;
    }
  }
  t.ok("every byte value, there and back", allSame);
  return t.done();
};
