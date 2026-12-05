// WP67 S2: a walk of a cause chain reads at most 64 links, the head counted
// (docs/wp67-error-causes.md D4), and stops at a link it has read before.
// `chain(n)` wraps a `Failure<DeepCode>` in `n` `Failure<WrapCode>` links, so
// the deep link is the chain's link `n + 1`: the 64th is found, the 65th is
// not. Two `Loop`s whose writable `cause`s name each other make a cycle: its
// line pins only that a cyclic chain ends with no match, which both queries
// answer the same whether the visited check or the cap stops them.
enum DeepCode { Bottom = "BOTTOM" }
enum WrapCode { Wrap = "WRAP" }

class Loop implements Error {
  readonly name: string = "Loop";
  readonly message: string = "loop";
  cause: Error | null = null;
}

class DbError implements Error {
  readonly name: string = "DbError";
  readonly message: string = "db";
  readonly cause: Error | null = null;
}

const chain = (wraps: i32): Error => {
  let e: Error = Failure.internal(DeepCode.Bottom, "deep");
  for (let i = 0; i < wraps; i++) {
    e = Failure.from(e, WrapCode.Wrap, "wrap");
  }
  return e;
};

const report = (wraps: i32): void => {
  const e = chain(wraps);
  const deep: Failure<DeepCode> | null = findCause(e);
  console.log(`${wraps + 1} links: ${e.hasCode("BOTTOM")} ${deep === null ? "none" : deep.message}`);
};

export const main = (): i32 => {
  report(2);
  report(63);
  report(64);
  report(70);
  const a = new Loop();
  const b = new Loop();
  a.cause = b;
  b.cause = a;
  const db: DbError | null = findCause(a);
  console.log(`cycle: ${a.hasCode("BOTTOM")} ${db === null ? "none" : db.message}`);
  return 0;
};
