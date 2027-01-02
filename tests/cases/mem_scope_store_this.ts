// `act` answers a number, allocates, and stores what it allocated into memory
// that outlives the call: a field of `this`.
// Its memory must not go back when it returns. One of the `mem_scope_store_*`
// cases, one per place; the suite runs each under ASan in both number modes.

class Keep {
  xs: Result<string, number>[];
  constructor() {
    this.xs = [];
  }
  act(n: number): number {
    let s: Result<string, number> = Ok(`text number ${n}`);
    s = n > 2 ? s : Ok("none");
    this.xs.push(s);
    return n;
  }
}

export const main = (): void => {
  const k = new Keep();
  let t = 0;
  for (let n = 0; n < 6; n++) {
    t += k.act(n);
  }
  for (const q of k.xs) {
    t += q.unwrapOr("").length;
  }
  console.log(`${t}`);
};
