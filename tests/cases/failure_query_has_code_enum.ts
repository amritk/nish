// WP67 S2: `e.hasCode(code)` in a program whose every `Failure` has an enum
// code. The walk reads each link as a `Failure<string>`, a type only
// `std/failure.ts` names, so the program's IR declares its body all the same.
enum AppCode { Load = "LOAD" }
enum IoCode { Missing = "ENOENT" }

const isLoad = <K>(f: Failure<K>): boolean => f.hasCode("LOAD");

export const main = (): i32 => {
  const io = Failure.internal(IoCode.Missing, "no file");
  const top = Failure.from(io, AppCode.Load, "cannot load");
  console.log(`${isLoad(top)} ${isLoad(io)} ${top.hasCode("ENOENT")}`);
  return 0;
};
