// A give-back of a buffer the wrong length answers `false` and keeps nothing:
// the stray buffer never reaches the free list, so the next take makes a buffer
// of the pool's own length.
import { BufferPool } from "nish/net/buffer-pool";

export const main = (): number => {
  const pool = new BufferPool("Test.pool", 16, 2);
  const a: u8[] = pool.take();
  const stray: u8[] = [1, 2, 3, 4, 5, 6, 7, 8];
  console.log(`give ${pool.give(stray, 8)}, giveSecret with nothing used ${pool.giveSecret(stray, 0)}`);
  console.log(`the stray buffer is as it was: ${stray[0]}, ${stray[7]}`);
  console.log(`lent ${pool.lent()}, made ${pool.made}`);
  console.log(`the next take has ${pool.take().length} bytes`);
  console.log(`the lent buffer still goes back: ${pool.give(a, 0)}`);
  return 0;
};
