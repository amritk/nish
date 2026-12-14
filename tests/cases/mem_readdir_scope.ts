// The same rule as `mem_getenv_scope`, for `readdirSync`: the array and every
// string in it are arena allocations, so a function that returns the listing
// (its `Result<string[], i32>`) gets no automatic arena scope. Reading
// `entries[0]` after 320 bytes of allocation is what a rewound arena would
// corrupt.
const listOf = (dir: string): Result<string[], i32> => {
  const label = `list ${dir}`;
  console.log(label);
  return readdirSync(dir);
};

export const main = (): number => {
  mkdirSync("build").isOk();
  const dir = "build/mem_readdir_scope";
  mkdirSync(dir).isOk();
  if (writeFileSync(`${dir}/only.txt`, "x").isErr()) {
    return 1;
  }
  const listed = listOf(dir);
  if (listed.isErr()) {
    console.log(`unreadable: err ${listed.error}`);
    return 1;
  }
  const entries = listed.value;
  let filler = "";
  for (let i = 0; i < 40; i++) {
    filler = `${filler}ZZZZZZZZ`;
  }
  console.log(`filled ${filler.length}`);
  console.log(`first: ${entries[0]}`);
  return 0;
};
