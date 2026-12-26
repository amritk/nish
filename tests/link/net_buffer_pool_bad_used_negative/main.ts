// A give-back whose used extent is negative answers `false` and keeps nothing.
// `give` leaves the buffer as it was; `giveSecret` wipes it all the same.
import { BufferPool } from "nish/net/buffer-pool";

export const main = (): number => {
  const pool = new BufferPool("Test.pool", 16, 2);
  const a: u8[] = pool.take();
  a[0] = 7;
  console.log(`give ${pool.give(a, -1)}, the buffer reads ${a[0]}`);
  console.log(`giveSecret ${pool.giveSecret(a, -1)}, the buffer reads ${a[0]}`);
  console.log(`lent ${pool.lent()}, made ${pool.made}`);
  return 0;
};
