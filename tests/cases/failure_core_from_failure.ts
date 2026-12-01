// WP67: `Failure.from` over a `Failure`: the lower head keeps its own code.
enum LowCode { Timeout = "TIMEOUT" }
enum AppCode { Sync = "SYNC" }

const chain = (e: Error): string => {
  const parts: string[] = [`${e.name}: ${e.message}`];
  let c = e.cause;
  while (c !== null) {
    parts.push(`${c.name}: ${c.message}`);
    c = c.cause;
  }
  return parts.join(" <- ");
};

export const main = (): i32 => {
  const low = Failure.internal(LowCode.Timeout, "no reply");
  const high = Failure.from(low, AppCode.Sync, "sync failed");
  console.log(`${String(high.code)} ${chain(high)}`);
  console.log(String(low.code));
  return 0;
};
