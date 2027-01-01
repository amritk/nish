// The classes this test decodes: `Doc` under a strict class and `Soft` under
// `coerce`. `more-shapes.ts` has the kinds of field and the options neither has.
import { JsonNumber, JsonRaw } from "nish/json-typed";

export enum Tone {
  Soft,
  Loud,
  Flat,
}

export enum Ev {
  Open,
  Close,
}

export enum NameKind {
  One,
  Many,
}

export class Inner {
  static readonly json = { optional: ["s"] };
  n: i32 = 7;
  s: string = "in";
}

export class Open {
  static readonly json = { rename: { kind: "type" } };
  readonly kind: Ev.Open = Ev.Open;
  path: string = "";
}

export class Close {
  static readonly json = { rename: { kind: "type" }, optional: ["code"] };
  readonly kind: Ev.Close = Ev.Close;
  code: i32 = 3;
}

/** A union told apart by its tag. */
export type Event = Open | Close;

export class One {
  static readonly json = { unwrap: "name" };
  readonly kind: NameKind.One = NameKind.One;
  name: string = "";
}

export class Many {
  static readonly json = { unwrap: "names" };
  readonly kind: NameKind.Many = NameKind.Many;
  names: string[];

  constructor() {
    this.names = [];
  }
}

/** A union told apart by the kind of its JSON value. */
export type Names = One | Many;

/** An event of no declared variant: a field given `new Open()` is that variant from there on. */
const first = (): Event => new Open();

export class Doc {
  static readonly json = {
    rename: { a: "A" },
    optional: [
      "b",
      "c",
      "e",
      "f",
      "s",
      "t",
      "tn",
      "inner",
      "link",
      "num",
      "xu",
      "xl",
      "xs",
      "xz",
      "ins",
      "tone",
      "tones",
      "ms",
      "mz",
      "names",
    ],
    presence: { c: "hasC", xz: "hasXz" },
    rest: "extra",
  };
  a: i32 = 1;
  b: u32 = 2;
  c: i64 = -3;
  hasC: boolean = false;
  d: u64 = 4;
  e: f64 = 0.5;
  f: boolean = true;
  s: string = "text";
  t: string | null = null;
  tn: string | null = "";
  inner: Inner;
  link: Inner | null = null;
  num: JsonNumber;
  raw: JsonRaw;
  xi: i32[];
  xu: u32[];
  xb: boolean[];
  xl: i64[];
  xq: u64[];
  xf: f64[];
  xs: string[];
  xz: string[] | null = null;
  hasXz: boolean = false;
  ins: Inner[];
  tone: Tone = Tone.Loud;
  tones: Tone[];
  mi: Map<string, i32>;
  mb: Map<string, boolean>;
  mf: Map<string, f64>;
  ms: Map<string, string>;
  mc: Map<string, Inner>;
  mz: Map<string, i32> | null = null;
  ev: Event;
  evs: Event[];
  names: Names | null = null;
  extra: Map<string, JsonRaw>;

  constructor() {
    this.inner = new Inner();
    this.num = new JsonNumber();
    this.raw = new JsonRaw();
    this.xi = [];
    this.xu = [];
    this.xb = [];
    this.xl = [];
    this.xq = [];
    this.xf = [];
    this.xs = [];
    this.ins = [];
    this.tones = [];
    this.mi = new Map<string, i32>();
    this.mb = new Map<string, boolean>();
    this.mf = new Map<string, f64>();
    this.ms = new Map<string, string>();
    this.mc = new Map<string, Inner>();
    this.ev = first();
    this.evs = [];
    this.extra = new Map<string, JsonRaw>();
  }
}

export class SoftInner {
  static readonly json = { coerce: true };
  n: i32 = 7;
  s: string = "in";
}

export class Soft {
  static readonly json = { coerce: true, presence: { a: "hasA" } };
  hasA: boolean = false;
  a: i32 = -1;
  b: u32 = 2;
  c: i64 = -3;
  d: u64 = 4;
  e: f64 = 0.5;
  f: boolean = true;
  s: string = "text";
  t: string | null = null;
  inner: SoftInner;
  link: SoftInner | null = null;
  num: JsonNumber;
  raw: JsonRaw | null = null;
  xi: i32[];
  xs: string[];
  xf: f64[];
  ins: SoftInner[];
  tone: Tone = Tone.Loud;
  tones: Tone[];
  mi: Map<string, i32>;
  ms: Map<string, string>;
  mc: Map<string, SoftInner>;

  constructor() {
    this.inner = new SoftInner();
    this.num = new JsonNumber();
    this.xi = [];
    this.xs = [];
    this.xf = [];
    this.ins = [];
    this.tones = [];
    this.mi = new Map<string, i32>();
    this.ms = new Map<string, string>();
    this.mc = new Map<string, SoftInner>();
  }
}
