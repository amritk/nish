// WP67: `Failure.from` over a string error makes it a `new Error` link.
enum AppCode { Save = "SAVE" }

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const why: string = "disk full";
  const f = Failure.from(why, AppCode.Save, "cannot save");
  console.log(chain(f));
  return 0;
};
