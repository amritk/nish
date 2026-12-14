// `readdirSync` answers a `Result<string[], i32>` (#2981): a call whose answer is dropped is
// refused, so an unreadable directory cannot pass unread.
export const main = (): i32 => {
  readdirSync("build/test");
  return 0;
};
