// WP15 §2/§8: a `substring` bound's clamp may only be folded on facts that
// hold where the *emitter* evaluates that bound. `emitSubstring` clamps
// argument 0 before argument 1 is evaluated, so nothing argument 1 does may
// reach back and prove argument 0. An argument cannot store into a local of the
// function that writes the call, so what is left to pin is that a clamp proved
// before the call is still folded across it.
const width = (): number => {
  return 6;
};

export const main = (): number => {
  const s = "hello world";

  // A call in argument 1 takes nothing away from a bound
  // argument 0 already proved. A callee cannot reach a caller's local and a
  // string's length is fixed at construction, so `n` is still in range and its
  // clamp is still folded -- the golden is what says so.
  const n = s.length;
  const c = s.substring(n, width());
  console.log(`c [${c}] ${c.length}`);

  // A literal `0` needs no facts at all, so it folds whatever argument 1 does.
  const d = s.substring(0, width() - 1);
  console.log(`d [${d}] ${d.length}`);
  return 0;
};
