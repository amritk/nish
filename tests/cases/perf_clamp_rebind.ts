// WP15 §2/§8: `emitSubstring` loads the receiver's length before either bound
// runs, so a bound judged after an argument rebound the receiver would be
// judged against a different string. An assignment is a statement (WP110 S2),
// so an argument that rebinds the receiver, or writes the other bound, is
// refused.
export const main = (): number => {
  let s = "hi";
  const long = "hello world";
  let n = 0;

  const a = s.substring((s = long).length > 0 ? (n = s.length) : (n = 0), n);
  console.log(`a [${a}] ${a.length}`);

  let u = "hi";
  const b = u.substring(0, (u = long).length);
  console.log(`b [${b}] ${b.length}`);
  return 0;
};
