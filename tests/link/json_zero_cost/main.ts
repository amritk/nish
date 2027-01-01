// A typed-JSON class with neither `constraints` nor `coerce` pays for
// neither (#3511): its `.json.decode.P` body keeps the arena mark/keep
// around the string read, and `%struct.JsonDecoder` holds only what a
// strict decode reads plus `failedKeyword` (32 bytes). `main.ll` pins both;
// a change that moves either must regenerate it and say why.
import { JsonDecoder, jsonDecode } from "nish/json-typed";
import { JsonLimits } from "nish/json-tokenizer";

export class P {
  id: i32 = 0;
  name: string = "";
  tags: string[] = [];
}

export const decodeP = (d: JsonDecoder, p: P): i32 => jsonDecode(d, p);

const bytes = (s: string): u8[] => {
  const out = new Array<u8>(toI32(s.length));
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(s.length); i += 1) {
    out[i] = toU8(s.charCodeAt(i));
  }
  return out;
};

export const main = (): i32 => {
  const src = bytes(`{"id":7,"name":"ab","tags":["x","y"]}`);
  const p = new P();
  const d = new JsonDecoder(src, 0, toI32(src.length), new JsonLimits());
  const code = decodeP(d, p);
  console.log(`${code} ${p.id} ${p.name} ${p.tags.length}`);
  return 0;
};
