// A pool of 0-byte buffers lends empty buffers and takes them back: the
// constructor accepts a size of 0, `take` makes a buffer of length 0, `give`
// and `giveSecret` take it back with a used extent of 0, and the next take
// lends the same buffer again instead of making another. This pins the
// pool's answer at size 0 as it stands: refusing it is recorded as an open
// question in `docs/security/README.md`'s row for `std/net/buffer-pool.ts`.
import { BufferPool } from "nish/net/buffer-pool";

export const main = (): i32 => {
  const pool = new BufferPool("Test.empty", 0, 1);
  const a: u8[] = pool.take();
  console.log(`length: ${a.length}, lent ${pool.lent()}, made ${pool.made}`);
  pool.give(a, 0);
  console.log(`after give: lent ${pool.lent()}`);
  const b: u8[] = pool.take();
  console.log(`taken again: length ${b.length}, made ${pool.made}`);
  pool.giveSecret(b, 0);
  console.log(`after giveSecret: lent ${pool.lent()}, made ${pool.made}`);
  console.log(`at the ceiling: ${pool.tryTake() !== null && pool.tryTake() === null}`);
  return 0;
};
