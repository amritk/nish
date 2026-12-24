// NL3030: this module exports a class `Map` of its own, which is legal by
// itself, while `map_clash_global.ts` names the global one. An exported class
// keeps its bare name as its symbol, so the program cannot have both; a private
// one is qualified by its module's path and may stay (WP57 S3d).
import { counted } from "./map_clash_global";

export class Map {
  size: i32 = 0;
}

export const main = (): i32 => new Map().size + counted();
