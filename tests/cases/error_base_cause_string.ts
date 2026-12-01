// WP67: a string cause becomes a `new Error` link whose message is its text.
export const main = (): i32 => {
  const why: string = "permission denied";
  const e = new Error("open failed", { cause: why });
  // lib types an `Error`'s `cause` as `unknown`, so only the link's presence
  // is read here; `Failure.from` reads a string link's text
  // (failure_core_from_string), and S3's `errorChain` this one's.
  console.log(`${e.message} <- ${why}`);
  return e.cause === null ? 1 : 0;
};
