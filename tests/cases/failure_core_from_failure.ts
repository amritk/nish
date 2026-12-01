// WP67: `Failure.from` over a `Failure`: the lower head keeps its own code.
enum LowCode { Timeout = "TIMEOUT" }
enum AppCode { Sync = "SYNC" }

// One step through the head's own typed `cause`: lib types an `Error`'s
// `cause` as `unknown`, so a walk past it waits for S3's `errorChain`.
const chain = <C>(f: Failure<C>): string => {
  const c = f.cause;
  return c === null ? `${f.name}: ${f.message}` : `${f.name}: ${f.message} <- ${c.name}: ${c.message}`;
};

export const main = (): i32 => {
  const low = Failure.internal(LowCode.Timeout, "no reply");
  const high = Failure.from(low, AppCode.Sync, "sync failed");
  console.log(`${String(high.code)} ${chain(high)}`);
  console.log(String(low.code));
  return 0;
};
