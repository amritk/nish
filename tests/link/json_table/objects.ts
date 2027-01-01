// `Doc` and `Soft` as `jsonDecode` fills them, written as `tables.ts` writes
// the table of the same JSON.
import { JsonRaw } from "nish/json-typed";
import { Doc, Ev, Event, Inner, NameKind, Names, Soft, SoftInner, Tone } from "./shapes";
import { quotedOrNull } from "./tables";
import { quoted } from "./view";

const inner = (o: Inner | null): string => (o === null ? "null" : `{${o.n} ${quoted(o.s)}}`);

const softInner = (o: SoftInner | null): string => (o === null ? "null" : `{${o.n} ${quoted(o.s)}}`);

const strings = (xs: string[]): string => `[${xs.map((x: string): string => ` ${quoted(x)}`).join("")}]`;

const i32s = (xs: i32[]): string => `[${xs.map((x: i32): string => ` ${x}`).join("")}]`;

const f64s = (xs: f64[]): string => `[${xs.map((x: f64): string => ` ${x}`).join("")}]`;

const tone = (t: Tone): i32 => (t === Tone.Soft ? 0 : t === Tone.Loud ? 1 : 2);

const event = (e: Event): string => {
  switch (e.kind) {
    case Ev.Open:
      return `open ${quoted(e.path)}`;
    case Ev.Close:
      return `close ${e.code}`;
  }
};

const names = (n: Names | null): string => {
  if (n === null) {
    return "null";
  }
  switch (n.kind) {
    case NameKind.One:
      return `one ${quoted(n.name)}`;
    case NameKind.Many:
      return `many ${strings(n.names)}`;
  }
};

const i32Map = (m: Map<string, i32>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${x}`);
  });
  return `{${out.join("")}}`;
};

const booleanMap = (m: Map<string, boolean>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${x}`);
  });
  return `{${out.join("")}}`;
};

const f64Map = (m: Map<string, f64>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${x}`);
  });
  return `{${out.join("")}}`;
};

const textMap = (m: Map<string, string>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${quoted(x)}`);
  });
  return `{${out.join("")}}`;
};

const innerMap = (m: Map<string, Inner>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${inner(x)}`);
  });
  return `{${out.join("")}}`;
};

const softInnerMap = (m: Map<string, SoftInner>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${softInner(x)}`);
  });
  return `{${out.join("")}}`;
};

const rawMap = (m: Map<string, JsonRaw>): string => {
  const out: string[] = [];
  m.forEach((x, k) => {
    out.push(` ${quoted(k)}=${quoted(x.text())}`);
  });
  return `{${out.join("")}}`;
};

export const docObject = (o: Doc): string => {
  const xz = o.xz;
  const mz = o.mz;
  const parts: string[] = [
    `a=${o.a} b=${o.b} c=${o.c} hasC=${o.hasC}`,
    `d=${o.d} e=${o.e} f=${o.f}`,
    `s=${quoted(o.s)} t=${quotedOrNull(o.t)} tn=${quotedOrNull(o.tn)}`,
    `inner=${inner(o.inner)} link=${inner(o.link)}`,
    `num=${quoted(o.num.text())} raw=${quoted(o.raw.text())}`,
    `xi=${i32s(o.xi)} xu=[${o.xu.map((x: u32): string => ` ${x}`).join("")}] xb=[${o.xb.map((x: boolean): string => ` ${x}`).join("")}]`,
    `xl=[${o.xl.map((x: i64): string => ` ${x}`).join("")}] xq=[${o.xq.map((x: u64): string => ` ${x}`).join("")}] xf=${f64s(o.xf)}`,
    `xs=${strings(o.xs)} xz=${xz === null ? "null" : strings(xz)} hasXz=${o.hasXz}`,
    `ins=[${o.ins.map((x: Inner): string => ` ${inner(x)}`).join("")}] tone=${tone(o.tone)} tones=${i32s(o.tones.map((x: Tone): i32 => tone(x)))}`,
    `mi=${i32Map(o.mi)} mb=${booleanMap(o.mb)} mf=${f64Map(o.mf)}`,
    `ms=${textMap(o.ms)} mc=${innerMap(o.mc)}`,
    `mz=${mz === null ? "null" : i32Map(mz)} ev=${event(o.ev)} evs=[${o.evs.map((x: Event): string => ` ${event(x)}`).join("")}]`,
    `names=${names(o.names)} extra=${rawMap(o.extra)}`,
  ];
  return parts.join("\n  ");
};

export const softObject = (o: Soft): string => {
  const raw = o.raw;
  const parts: string[] = [
    `a=${o.a} hasA=${o.hasA} b=${o.b} c=${o.c}`,
    `d=${o.d} e=${o.e} f=${o.f}`,
    `s=${quoted(o.s)} t=${quotedOrNull(o.t)}`,
    `inner=${softInner(o.inner)} link=${softInner(o.link)}`,
    `num=${quoted(o.num.text())} raw=${raw === null ? "null" : quoted(raw.text())}`,
    `xi=${i32s(o.xi)} xs=${strings(o.xs)} xf=${f64s(o.xf)}`,
    `ins=[${o.ins.map((x: SoftInner): string => ` ${softInner(x)}`).join("")}] tone=${tone(o.tone)} tones=${i32s(o.tones.map((x: Tone): i32 => tone(x)))}`,
    `mi=${i32Map(o.mi)} ms=${textMap(o.ms)} mc=${softInnerMap(o.mc)}`,
  ];
  return parts.join("\n  ");
};
