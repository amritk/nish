// What the encoders allocate, with `Arena.used()` read on each side of every
// call: `percentEncodedLength` and `percentEncode` nothing, and
// `FormWriter.finish` its answer and nothing else, by growing the arena by as
// much as one `new Array<u8>` of the same length does.
import {
  FormWriter,
  percentEncode,
  percentEncodedLength,
  URL_ENCODE_COMPONENT,
  URL_ENCODE_FORM,
  URL_ENCODE_PATH_SEGMENT,
} from "nish/net/url";

/** Rounds after the warm-up, every one measured. */
const ROUNDS: i32 = 10000;

/** A call that failed, larger than any sum of lengths a round adds. */
const FAILED: i32 = -1000000;

/** `src` encoded with `set`: how many bytes were written, or `FAILED`. */
const encodeOnce = (src: u8[], out: u8[], set: i32): i32 => {
  const want: i32 = percentEncodedLength(src, 0, toI32(src.length), set);
  const wrote: i32 = percentEncode(src, 0, toI32(src.length), out, 0, set);
  return wrote > 0 && wrote === want ? wrote : FAILED;
};

export const main = (): i32 => {
  const text: string = "J Doe & sons/100%\r\n=+0";
  const src: u8[] = new Array<u8>(toI32(text.length));
  for (let i: i32 = 0; i < toI32(src.length); i++) {
    src[i] = toU8(text.charCodeAt(i));
  }
  const out: u8[] = new Array<u8>(3 * toI32(src.length));
  // One writer for every round: a writer made inside the loop is freed within
  // it, and the meter would read that as well.
  const form: FormWriter = new FormWriter();
  form.add("name", text);
  form.add("page", "7");
  let encodersKept: i64 = 0;
  let finishKept: i64 = 0;
  let oneArray: i64 = 0;
  let failures: i32 = 0;
  let checksum: i64 = 0;
  for (let k: i32 = -5; k < ROUNDS; k++) {
    // One byte of the input moves each round, so no call can be done once.
    src[toI32(src.length) - 1] = toU8(48 + ((k + 5) % 10));
    const start: i64 = Arena.used();
    const wrote: i32 =
      encodeOnce(src, out, URL_ENCODE_COMPONENT) +
      encodeOnce(src, out, URL_ENCODE_PATH_SEGMENT) +
      encodeOnce(src, out, URL_ENCODE_FORM);
    const encoded: i64 = Arena.used() - start;
    const before: i64 = Arena.used();
    const body: u8[] = form.finish();
    const finished: i64 = Arena.used() - before;
    const control: i64 = Arena.used();
    const same: u8[] = new Array<u8>(toI32(body.length));
    const allocated: i64 = Arena.used() - control;
    if (k >= 0) {
      encodersKept += encoded;
      finishKept += finished;
      oneArray += allocated;
      if (wrote < 0 || same.length !== body.length) {
        failures += 1;
      }
      checksum += toI64(wrote) + toI64(body.length);
    }
  }
  console.log(`rounds ${ROUNDS} failures ${failures} encoders kept ${encodersKept} checksum ${checksum}`);
  console.log(`finish kept ${finishKept}, one array of its length ${oneArray}`);
  return 0;
};
