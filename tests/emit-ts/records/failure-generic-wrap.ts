// WP67: `e.wrap` and `e.wrapPublic` in generic bodies: one whose cause is a
// `Failure<K>`, instantiated at each of two codes in both orders, and one whose
// code is a type parameter, at a string and at an enum. Each instantiation
// picks its own template from its own cause's type and checks its own code. A
// receiver whose type is a bare type parameter is refused, so every cause
// here is a `Failure` or a `string`.
enum AppCode { Load = "LOAD" }
enum IoCode { Missing = "ENOENT" }

const hidden = <K>(why: Failure<K>): Failure<AppCode> => why.wrap(AppCode.Load, "load failed");
const hiddenToo = <K>(why: Failure<K>): Failure<AppCode> => why.wrap(AppCode.Load, "load failed");
const told = <K>(why: Failure<K>): Failure<AppCode> => why.wrapPublic(AppCode.Load, "load failed");
const coded = <C>(why: string, code: C): Failure<C> => why.wrap(code, "coded");
const codedToo = <C>(why: string, code: C): Failure<C> => why.wrapPublic(code, "coded");

const shown = <C>(f: Failure<C>): string => {
  const c = f.cause;
  const under = c === null ? "none" : c.message;
  return `${String(f.code)} ${f.message} <- ${under} ${f.public}`;
};

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no file");
  const raw = Failure.public("EOF", "short read");
  // An enum-coded cause, then a string-coded one.
  console.log(shown(hidden(io)));
  console.log(shown(hidden(raw)));
  // A string-coded cause, then an enum-coded one.
  console.log(shown(hiddenToo(raw)));
  console.log(shown(hiddenToo(io)));
  console.log(shown(told(io)));
  console.log(shown(told(raw)));
  // A string code, then an enum code, and the other way round.
  // `shown` reads a code through `String`, which takes no `string`, so the
  // string-coded ones print their own.
  const a = coded("disk full", "RAW");
  console.log(`${a.code} ${a.message} ${a.public}`);
  console.log(shown(coded("disk full", AppCode.Load)));
  console.log(shown(codedToo("disk full", AppCode.Load)));
  const b = codedToo("disk full", "RAW");
  console.log(`${b.code} ${b.message} ${b.public}`);
  return 0;
};
