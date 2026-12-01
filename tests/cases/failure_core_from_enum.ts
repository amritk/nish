// WP67: `Failure.from` over a string enum error: the link's message is the
// member's text.
enum IoCode { Denied = "EACCES" }
enum AppCode { Open = "OPEN" }

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const code: IoCode = IoCode.Denied;
  const f = Failure.from(code, AppCode.Open, "cannot open");
  console.log(chain(f));
  return 0;
};
