// The smallest table that has one slot of each width: a string's two words, a
// list's one and a boolean's bit. `flat.ll` beside this file is its golden: the
// record's body allocates a row in the table and no object.

import { JsonDecoder, JsonTable, jsonDecodeTable } from "nish/json-typed";

export class Flat {
  static readonly json = { optional: ["tags"] };
  name: string = "";
  tags: i32[] = [];
  done: boolean = false;
}

export const flat = (d: JsonDecoder, out: JsonTable<Flat>): i32 => jsonDecodeTable(d, out);
