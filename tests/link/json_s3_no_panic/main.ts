// The json readers std-panics stage S3 names compile under `--deny-panics`
// (`args`): jsonField and jsonFields (through jsonKeyEquals, jsonValueText,
// jsonUnescape and jsonHex4), JsonTokenizer.isIntegral (through
// jsonTokDigitsExceed, on the numbers with an exponent) and
// JsonDocument.isIntegral. A call that reaches an unproven site in any of
// them refuses this compile, and `expected.panics` fails on a site that
// moves, drops or turns unproven.
import { jsonField, jsonFields } from "nish/json";
import { JsonTokenizer, JsonLimits, JSON_TOK_NUMBER } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

const bytes = (s: string): u8[] => {
  const out: u8[] = [];
  for (let i = 0; i < s.length; i++) {
    out.push(toU8(s.charCodeAt(i)));
  }
  return out;
};

export const main = (): number => {
  const object = "{\"a\":\"x\\u0041\",\"b\":12}";
  const a: string | null = jsonField(object, "a");
  console.log(a === null ? "null" : a);
  const both: (string | null)[] = jsonFields(object, ["b", "c"]);
  for (const v of both) {
    console.log(v === null ? "null" : v);
  }

  const src = bytes("[123456789012345678901, 1.0, 2.5, 1.5e3, 1.25e1, 1e-2, 100e-2]");
  const tok = new JsonTokenizer(src, 0, src.length, new JsonLimits());
  let kind = tok.next();
  while (kind !== 0) {
    if (kind === JSON_TOK_NUMBER) {
      console.log(tok.isIntegral() ? "whole" : "not whole");
    }
    kind = tok.next();
  }

  const one = bytes("7");
  const doc = new JsonDocument(new JsonLimits());
  console.log(doc.isIntegral(doc.parse(one, 0, one.length)) ? "whole" : "not whole");
  return 0;
};
