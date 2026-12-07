// A descriptor bridge answers a `Result`: one whose answer is dropped is
// refused, as `writeFileSync`'s is, so a failed close cannot pass unread.
export const main = (): i32 => {
  fileCloseResult(3);
  return 0;
};
