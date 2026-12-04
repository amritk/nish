// WP67 S3: a string or a string-enum error renders as its text, one line;
// control characters in any rendered piece are written as `\xHH`.
enum Reason { Busy = "busy", Odd = "odd\u001bcode" }

class TabError implements Error {
  readonly name: string = "TabError";
  readonly message: string = "line\none\t\x7f";
  readonly cause: Error | null = null;
}

export const main = (): i32 => {
  console.log(errorText("disk full"));
  console.log(errorText(Reason.Busy));
  for (const line of errorChain("a\u0001b")) {
    console.log(line);
  }
  console.log(errorText(new TabError()));
  const f = Failure.from(new TabError(), Reason.Odd, "bad\rinput");
  for (const line of errorChain(f)) {
    console.log(line.substring(0, 24));
  }
  return errorChain(Reason.Busy).length === 1 ? 0 : 1;
};
