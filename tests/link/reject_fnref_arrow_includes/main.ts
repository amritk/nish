// WP51 stage 3 (NL2875): `includes` compares its argument with each element by
// identity, and the elements here are two evaluations of one arrow.
type F = (x: i32) => i32
const mk = (): F => {
  return (x: i32) => x + 1
};
export const main = (): void => {
  const fs: F[] = [mk(), mk()]
  console.log(fs.includes(fs[1]))
};
