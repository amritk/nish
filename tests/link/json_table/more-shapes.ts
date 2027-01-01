// The kinds of field and the class options that `Doc` and `Soft` of `shapes.ts`
// leave out.
// Each class has its two-word slots first and no boolean, so a record's
// one-word slots follow its two-word ones with no flag word between.
import { JsonNumber, JsonRaw } from "nish/json-typed";
import { Event, Inner, SoftInner, Tone } from "./shapes";

export enum Hue {
  Red = "red",
  Blue = "b\u00fc",
}

export enum Part {
  Round,
  Square,
}

export class Round {
  static readonly json = { tag: "r" };
  readonly part: Part.Round = Part.Round;
  n: i32 = 0;
}

export class Square {
  static readonly json = { tag: "" };
  readonly part: Part.Square = Part.Square;
  s: string = "";
}

/** A union whose variants give their own tags. */
export type Shape = Round | Square;

/** A class that may be a `$ref`, and refuses a key it has no field for. */
export class Refers {
  static readonly json = { ref: true, unknown: "error", optional: ["n"] };
  ref: string | null = null;
  n: i32 = 1;
}

/** A class that skips a key it has no field for. */
export class Skips {
  static readonly json = { unknown: "ignore", optional: ["n"] };
  n: i32 = 2;
}

export class More {
  static readonly json = {
    optional: [
      "word",
      "num",
      "hue",
      "hues",
      "xr",
      "xm",
      "mu",
      "ml",
      "mq",
      "mt",
      "mh",
      "ma",
      "ms",
      "me",
      "mn",
      "mo",
      "mm",
      "mr",
      "mi",
      "shape",
      "refers",
      "skips",
      "us",
      "ub",
      "ul",
      "uq",
      "uu",
      "ui",
    ],
    constraints: {
      word: { minLength: 1, maxLength: 8 },
      num: { maximum: 900 },
      us: { uniqueItems: true },
      ub: { uniqueItems: true },
      ul: { uniqueItems: true },
      uq: { uniqueItems: true },
      uu: { uniqueItems: true },
      ui: { uniqueItems: true },
    },
  };
  word: string = "more";
  num: JsonNumber = new JsonNumber();
  hue: Hue = Hue.Blue;
  hues: Hue[] = [];
  xr: JsonRaw[] = [];
  xm: JsonNumber[] = [];
  mu: Map<string, u32> = new Map<string, u32>();
  ml: Map<string, i64> = new Map<string, i64>();
  mq: Map<string, u64> = new Map<string, u64>();
  mt: Map<string, Tone> = new Map<string, Tone>();
  mh: Map<string, Hue> = new Map<string, Hue>();
  ma: Map<string, i32[]> = new Map<string, i32[]>();
  ms: Map<string, string[] | null> = new Map<string, string[] | null>();
  mn: Map<string, Inner | null> = new Map<string, Inner | null>();
  mo: Map<string, string | null> = new Map<string, string | null>();
  mm: Map<string, JsonNumber> = new Map<string, JsonNumber>();
  mr: Map<string, JsonRaw> = new Map<string, JsonRaw>();
  mi: Map<string, Map<string, i32>> = new Map<string, Map<string, i32>>();
  shape: Shape | null = null;
  refers: Refers = new Refers();
  us: string[] = [];
  ub: boolean[] = [];
  ul: i64[] = [];
  uq: u64[] = [];
  uu: u32[] = [];
  ui: i32[] = [];
  me: Map<string, Event> = new Map<string, Event>();
  skips: Skips = new Skips();
}

/** `Refers` under `coerce`. */
export class SoftRefers {
  static readonly json = { coerce: true, ref: true };
  ref: string | null = null;
  n: i32 = 1;
}

export class SoftRound {
  static readonly json = { coerce: true, tag: "r" };
  readonly part: Part.Round = Part.Round;
  n: i32 = 5;
}

export class SoftSquare {
  static readonly json = { coerce: true, tag: "" };
  readonly part: Part.Square = Part.Square;
  s: string = "side";
}

/** `Shape` under `coerce`. */
export type SoftShape = SoftRound | SoftSquare;

/** `More` under `coerce`, which takes a union only as a field that may be `null`, and keeps unknown keys. */
export class MoreSoft {
  static readonly json = {
    coerce: true,
    rest: "rest",
    constraints: {
      word: { minLength: 1, maxLength: 8 },
      num: { maximum: 900 },
      us: { uniqueItems: true },
      ub: { uniqueItems: true },
      ul: { uniqueItems: true },
      uq: { uniqueItems: true },
      uu: { uniqueItems: true },
      ui: { uniqueItems: true },
    },
  };
  word: string = "more";
  num: JsonNumber = new JsonNumber();
  raw: JsonRaw | null = null;
  hue: Hue = Hue.Blue;
  hues: Hue[] = [];
  xr: JsonRaw[] = [];
  xm: JsonNumber[] = [];
  mu: Map<string, u32> = new Map<string, u32>();
  ml: Map<string, i64> = new Map<string, i64>();
  mq: Map<string, u64> = new Map<string, u64>();
  mt: Map<string, Tone> = new Map<string, Tone>();
  mh: Map<string, Hue> = new Map<string, Hue>();
  ma: Map<string, i32[]> = new Map<string, i32[]>();
  ms: Map<string, string[] | null> = new Map<string, string[] | null>();
  mn: Map<string, SoftInner | null> = new Map<string, SoftInner | null>();
  mo: Map<string, string | null> = new Map<string, string | null>();
  mm: Map<string, JsonNumber> = new Map<string, JsonNumber>();
  mr: Map<string, JsonRaw> = new Map<string, JsonRaw>();
  mi: Map<string, Map<string, i32>> = new Map<string, Map<string, i32>>();
  shape: SoftShape | null = null;
  refers: SoftRefers = new SoftRefers();
  us: string[] = [];
  ub: boolean[] = [];
  ul: i64[] = [];
  uq: u64[] = [];
  uu: u32[] = [];
  ui: i32[] = [];
  rest: Map<string, JsonRaw> = new Map<string, JsonRaw>();
}

/** A variant decoded on its own, and below it the same one with another tag: their layouts are not one. */
export class TagOne {
  static readonly json = { tag: "one" };
  readonly part: Part.Round = Part.Round;
  n: i32 = 0;
}

export class TagTwo {
  static readonly json = { tag: "two" };
  readonly part: Part.Round = Part.Round;
  n: i32 = 0;
}

/** A class's `tag` is its tag's text only where a union has it as a variant. */
export type OfOne = TagOne | Square;
export type OfTwo = TagTwo | Square;
