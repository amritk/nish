// The three json stores WP86 S4 took off `nish:unsafe` and invented answers
// compile under `--deny-panics` (`args`): `JsonDocument.storeSpan` and
// `copySpan` store each byte by an index the prover discharges, `newNode`
// grows each column to the index it names, and `jsonEqual` keeps its pairs
// on one stack. `expected.panics` fails on a site that moves, turns unproven
// or comes back as `unchecked`; the lines below pin what each one answers.
import { jsonEqual } from "nish/json-equal";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDocument } from "nish/json-value";

export const main = (): number => {
  const doc = new JsonDocument(new JsonLimits());
  const text = "say \"hi\"\nthere";
  const at = doc.byteTop;
  const n = doc.storeSpan(text, 4, 8, -1);
  console.log(`storeSpan: ${n} bytes, ${doc.string(doc.newStoredString(at, n))}`);
  console.log(`storeSpan: a line break refuses, ${doc.storeSpan(text, 4, 10, -1)}`);
  console.log(`storeSpan: the stop byte refuses, ${doc.storeSpan(text, 4, 8, 34)}`);
  const at2 = doc.byteTop;
  const m = doc.copySpan(text, 9, 14);
  console.log(`copySpan: ${m} bytes, ${doc.string(doc.newStoredString(at2, m))}`);
  console.log(`copySpan: a span past the text, ${doc.copySpan(text, 9, 15)}`);

  // Every value `newNode` makes is a fresh index, so a thousand of them read back in order.
  let wide = "[";
  for (let i = 0; i < 1000; i++) {
    wide = i === 0 ? `${wide}${i}` : `${wide},${i}`;
  }
  wide = `${wide}]`;
  const root = doc.parseText(wide);
  console.log(`newNode: ${doc.length(root)} values, the last ${doc.numberText(doc.at(root, 999))}`);

  const da = new JsonDocument(new JsonLimits());
  const db = new JsonDocument(new JsonLimits());
  const a = da.parseText("{\"a\":[1,{\"b\":null}],\"c\":\"x\"}");
  const b = db.parseText("{\"c\":\"x\",\"a\":[1.0,{\"b\":null}]}");
  const dc = new JsonDocument(new JsonLimits());
  const c = dc.parseText("{\"c\":\"x\",\"a\":[1,{\"b\":false}]}");
  console.log(`jsonEqual: members in another order, ${jsonEqual(da, a, db, b)}`);
  console.log(`jsonEqual: one leaf differs, ${jsonEqual(da, a, dc, c)}`);
  return 0;
};
