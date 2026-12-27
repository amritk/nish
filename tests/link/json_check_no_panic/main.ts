// The checks a decode makes that keep state on the decoder compile under
// `--deny-panics` (`args`): `multipleOf` on an `f64` and on a `JsonNumber`,
// and `pattern`. A program is in the no-panic scope by default, so a site left
// unproven in what these reach refuses every program with such a field, and
// here it refuses this compile. The other cases build with `--allow-panics`,
// where the same site passes unseen.
import { JsonLimits } from "nish/json-tokenizer";
import {
  JsonCoerceDecoder,
  JsonDecoder,
  JsonNumber,
  jsonDecode,
  jsonDecodeCoerce,
} from "nish/json-typed";

class Halves {
  static readonly json = { constraints: { n: { multipleOf: 0.5 } } };
  n: f64 = 0;
}

class Cents {
  static readonly json = { constraints: { n: { multipleOf: 0.01 } } };
  n: JsonNumber;

  constructor() {
    this.n = new JsonNumber();
  }
}

class Code {
  static readonly json = { constraints: { code: { pattern: "^[A-Z]{2}[0-9]+$" } } };
  code: string = "";
}

/** Under `coerce` the check reads the number between a string's quotes. */
class Quoted {
  static readonly json = { coerce: true, optional: ["n"], constraints: { n: { multipleOf: 0.5 } } };
  n: f64 = 7;
}

const bytes = (s: string): u8[] => {
  const out: u8[] = [];
  for (let i = 0; i < s.length; i++) {
    out.push(toU8(s.charCodeAt(i)));
  }
  return out;
};

const decode = <T>(text: string, out: T): string => {
  const src = bytes(text);
  const d = new JsonDecoder(src, 0, src.length, new JsonLimits());
  jsonDecode(d, out);
  return d.failed === 0 ? "ok" : `failed ${d.failed}`;
};

const quoted = (text: string): f64 => {
  const src = bytes(text);
  const d = new JsonCoerceDecoder(src, 0, src.length, new JsonLimits());
  const out = new Quoted();
  jsonDecodeCoerce(d, out);
  return out.n;
};

export const main = (): number => {
  console.log(`f64: ${decode(`{"n":2.5}`, new Halves())}, ${decode(`{"n":2.4}`, new Halves())}`);
  console.log(`JsonNumber: ${decode(`{"n":0.07}`, new Cents())}, ${decode(`{"n":0.075}`, new Cents())}`);
  console.log(`pattern: ${decode(`{"code":"AB12"}`, new Code())}, ${decode(`{"code":"ab12"}`, new Code())}`);
  console.log(`quoted: ${quoted(`{"n":"2.5"}`)}, ${quoted(`{"n":"2.4"}`)}`);
  return 0;
};
