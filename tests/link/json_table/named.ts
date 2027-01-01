// A `JsonTable<T>` named where a type is written rather than where a table is
// made: a return type, a class's field and a parameter. `T` is an imported
// class that holds a class and a `Map`, whose own types the compiler must
// still find.
import { JsonLimits } from "nish/json-tokenizer";
import { JsonDecoder, JsonTable, jsonDecode, jsonDecodeTable } from "nish/json-typed";
import { Kept, Mentioned, Returned } from "./named-shapes";
import { bytes } from "./view";

const decoder = (json: u8[]): JsonDecoder => new JsonDecoder(json, 0, toI32(json.length), new JsonLimits());

const returned = (json: u8[]): JsonTable<Returned> => {
  const out = new JsonTable<Returned>();
  jsonDecodeTable(decoder(json), out);
  return out;
};

class Holder {
  table: JsonTable<Kept> = new JsonTable<Kept>();
}

/** Only names the table of a class that is decoded into an object. */
const room = (table: JsonTable<Mentioned> | null): i32 => (table === null ? 0 : table.used);

export const named = (): void => {
  const json = bytes('{"m":{},"leaf":{"n":3}}');
  const holder = new Holder();
  const held = jsonDecodeTable(decoder(json), holder.table);
  const object = new Mentioned();
  const plain = jsonDecode(decoder(json), object);
  console.log(`named: ${returned(json).used} words, ${held} and ${holder.table.used}, ${plain} and ${object.leaf.n}, ${room(null)}`);
};
