// A `JsonNumber` field with range bounds decodes in a program compiled with no
// flags (`strict`), so under the no-panic default: `jsonDecode` compares the
// number's text to each bound, and `JsonNumber.text()` answers `""` for a
// `count` outside `bytes` instead of slicing past them. A slice there that is
// not proven refuses this compile.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonNumber, jsonDecode } from "nish/json-typed";

export class Price {
  static readonly json = {
    constraints: { amount: { minimum: 0.01, maximum: 99.99 }, rate: { exclusiveMinimum: 0, exclusiveMaximum: 0.3 } },
  };
  amount: JsonNumber;
  rate: JsonNumber;
  constructor() {
    this.amount = new JsonNumber();
    this.rate = new JsonNumber();
  }
}

/** Decodes `text` and shows `failed errorAt failedKeyword`, and the numbers kept when it passes. */
const show = (text: string): void => {
  const src: u8[] = [];
  for (let i = 0; i < text.length; i++) {
    src.push(toU8(text.charCodeAt(i)));
  }
  const d = new JsonDecoder(src, 0, src.length, new JsonLimits());
  const out = new Price();
  jsonDecode(d, out);
  const kept = d.failed === 0 ? ` ${out.amount.text()} ${out.rate.text()}` : "";
  console.log(`${d.failed} ${d.errorAt} ${d.failedKeyword}${kept}`);
};

export const main = (): number => {
  show('{"amount":0.01,"rate":0.29999999999999999999}');
  show('{"amount":99.990,"rate":1e-400}');
  show('{"amount":0.00999999999999999999,"rate":0.1}');
  show('{"amount":99.99000000000000000001,"rate":0.1}');
  show('{"amount":1,"rate":0.0}');
  show('{"amount":1,"rate":0.3}');

  // `count` is a public field, so a caller can set it past the bytes.
  const n = new JsonNumber();
  n.count = 2;
  console.log(`past [${n.text()}]`);
  n.count = -1;
  console.log(`below [${n.text()}]`);
  n.count = 1;
  console.log(`whole [${n.text()}]`);
  return 0;
};
