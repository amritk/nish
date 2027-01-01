// A clause that ends in `panic` leaves the `switch`, so the loop around it
// still knows what each pass leaves in `k`: never `K.C`, which the body
// overwrites before the pass ends. A pass that gave up on the clause would
// take the comparison.
enum K { A, B, C }
const spin = (n: number): number => {
  let k: K = K.A;
  let hits = 0;
  for (let i = 0; i < n; i += 1) {
    if (k === K.C) {
      hits += 1;
    }
    k = K.C;
    k = K.A;
    switch (i) {
      case 9:
        panic("no");
      case 1:
        k = K.B;
        break;
      default:
        hits += 1;
    }
  }
  return hits;
};
export const test = (): number => spin(3);
