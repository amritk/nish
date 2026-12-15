// `readdirSync`: a directory's entries, sorted by bytes and without `.` or `..`.
//
// The case builds the directory it lists, so the golden does not depend on the
// repository's layout, and creates every level itself because `mkdirSync` is not
// recursive. `b.txt` is written before `a.txt` on purpose: the order below is the
// listing's own, not the order the file system happened to store them in.
export const main = (): number => {
  mkdirSync("build").isOk();
  const dir = "build/io_readdir";
  mkdirSync(dir).isOk();
  mkdirSync(`${dir}/sub`).isOk();
  if (writeFileSync(`${dir}/b.txt`, "b").isErr()) {
    return 1;
  }
  if (writeFileSync(`${dir}/a.txt`, "a").isErr()) {
    return 1;
  }
  if (writeFileSync(`${dir}/.hidden`, "h").isErr()) {
    return 1;
  }

  const listed = readdirSync(dir);
  if (listed.isErr()) {
    console.log(`unreadable: err ${listed.error}`);
    return 1;
  }
  const entries = listed.value;
  // A dotfile is an entry, so the count is four and `.hidden` sorts first.
  console.log(`${entries.length}: ${entries.join(",")}`);

  // An empty directory is `Ok` with an empty array, which is not the `Err`
  // that io_readdir_null.ts pins.
  const empty = readdirSync(`${dir}/sub`);
  if (empty.isErr()) {
    console.log(`sub unreadable: err ${empty.error}`);
    return 1;
  }
  console.log(`empty: ${empty.value.length}`);
  return 0;
};
