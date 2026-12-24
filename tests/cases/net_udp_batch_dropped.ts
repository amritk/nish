// `udpSendBatch` answers a `Result`, and a batch whose answer is dropped is a
// send whose short count or refusal nobody reads: the call may not stand as a
// statement.
export const main = (): i32 => {
  const none: u8[] = [];
  const zero: i32[] = [];
  udpSendBatch(-1, none, zero, zero, none, zero, zero, zero, 0);
  return 0;
};
