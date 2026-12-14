// The other half of `readdirSync`: `Err` with the errno when there is no
// directory to list, 2 (`ENOENT`) for a missing path and 20 (`ENOTDIR`) for a
// plain file. It is a different answer from the `Ok` empty array an empty
// directory gives (io_readdir), which is the whole reason the type is
// `Result<string[], i32>` — and the error is handled the ordinary way, so the
// listing cannot be indexed unchecked.
const listing = (r: Result<string[], i32>): string => (r.ok ? `ok ${r.value.length}` : `err ${r.error}`);

export const main = (): number => {
  mkdirSync("build").isOk();
  if (writeFileSync("build/io_readdir_null.txt", "not a directory").isErr()) {
    return 1;
  }
  console.log(`missing: ${listing(readdirSync("build/no-such-directory"))}`);
  console.log(`plain file: ${listing(readdirSync("build/io_readdir_null.txt"))}`);
  return 0;
};
