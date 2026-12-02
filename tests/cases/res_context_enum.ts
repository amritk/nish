// WP67: `r.context` on a string enum error: the link's message is the
// member's text.
enum IoCode { Missing = "ENOENT" }
enum AppCode { Open = "OPEN" }

const open = (): Result<i32, IoCode> => Err(IoCode.Missing);

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const r = open().context(AppCode.Open, "cannot open");
  if (r.ok) {
    return 1;
  }
  console.log(`${String(r.error.code)} ${chain(r.error)}`);
  return 0;
};
