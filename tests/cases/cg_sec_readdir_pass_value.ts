// CG-5 since #2981: `readdirSync` answers a `Result`, and its `.value` is the
// listing made in the pass, not memory older than it. Keeping that array in an
// outer local and rewinding the pass let the next pass's strings overwrite it.
// docs/security/codegen.md, finding CG-5.
export const test = (): number => {
  mkdirSync("build").isOk();
  const dir = "build/cg_sec_readdir_pass_value";
  mkdirSync(dir).isOk();
  if (writeFileSync(`${dir}/alpha_first_entry`, "a").isErr()) {
    return 1;
  }
  let kept: string[] = [];
  for (let i = 0; i < 3; i++) {
    const pad = i === 0 ? "" : "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ";
    const junk = `${pad}${i}`;
    const names = readdirSync(dir);
    if (names.isOk() && i === 0) {
      kept = names.value;
    }
    if (junk.length === 1000) {
      console.log("never");
    }
  }
  const keep = kept.length > 0 ? kept[0] : "empty";
  console.log(`${keep.length}`);
  console.log(keep === "alpha_first_entry" ? "intact" : "corrupted");
  return 0;
};
