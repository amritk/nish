// #235: an assignment to a narrowed variable ends its narrowing for every
// test after it. `p = null` runs after `p !== null`
// was tested, so `p.v` reads a `Node2 | null`. Before the fix this
// compiled, and the program read a field of `null`.
class Node2 {
  v: number = 1;
}

export const main = (): void => {
  let p: Node2 | null = new Node2();
  if (p !== null) {
    p = null;
    if (p.v > 0) {
      console.log("x");
    }
  }
};
