// A give-back whose used extent runs past the buffer answers `false` and keeps
// nothing. `give` leaves the buffer as it was; `giveSecret` wipes it all the
// same, since the borrower said that it holds secrets.
import { BufferPool } from "nish/net/buffer-pool";

export const main = (): number => {
  const pool = new BufferPool("Test.pool", 16, 2);
  const a: u8[] = pool.take();
  a[0] = 7;
  a[15] = 9;
  console.log(`give ${pool.give(a, 17)}, the buffer reads ${a[0]}, ${a[15]}`);
  console.log(`giveSecret ${pool.giveSecret(a, 17)}, the buffer reads ${a[0]}, ${a[15]}`);
  console.log(`lent ${pool.lent()}, made ${pool.made}`);
  console.log(`with an extent inside it, it goes back: ${pool.giveSecret(a, 16)}, lent ${pool.lent()}`);
  return 0;
};
