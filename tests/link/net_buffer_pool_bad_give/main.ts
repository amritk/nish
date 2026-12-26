// A second give-back of the one buffer lent answers `false`, through `give`
// and through `giveSecret`: with nothing lent, the free list would hold one
// buffer twice and lend it to two borrowers at once.
import { BufferPool } from "nish/net/buffer-pool";

export const main = (): number => {
  const pool = new BufferPool("Test.pool", 16, 2);
  const a: u8[] = pool.take();
  console.log(`the first give-back: ${pool.give(a, 4)}`);
  console.log(`give again ${pool.give(a, 4)}, giveSecret again ${pool.giveSecret(a, 4)}`);
  console.log(`lent ${pool.lent()}, made ${pool.made}`);
  const b: u8[] = pool.take();
  const c: u8[] = pool.take();
  b[0] = 1;
  console.log(`two takes after it share nothing: ${c[0]}, made ${pool.made}`);
  return 0;
};
