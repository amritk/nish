// CG-5 since #2981: `readdirSync` answers a `Result`, and `unwrapOr`, `expect`
// and `orReturn` hand out the listing made in the pass, not memory older than
// it. Keeping one of its names in an outer local and rewinding the pass let the
// next pass's strings overwrite it. One loop per method, each keeping the first pass's name
// straight out of the call and reading it back after two more passes. docs/security/codegen.md, finding CG-5.
const PAD: string = "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ";

const report = (how: string, keep: string): void => {
  console.log(`${how}: ${keep.length} ${keep === "alpha_first_entry" ? "intact" : "corrupted"}`);
};

const viaUnwrapOr = (dir: string): void => {
  const none: string[] = ["none"];
  let keep = "unset";
  for (let i = 0; i < 3; i++) {
    const junk = `${i === 0 ? "" : PAD}${i}`;
    if (i === 0) {
      keep = readdirSync(dir).unwrapOr(none)[0];
    }
    if (junk.length === 1000) {
      console.log("never");
    }
  }
  report("unwrapOr", keep);
};

const viaExpect = (dir: string): void => {
  let keep = "unset";
  for (let i = 0; i < 3; i++) {
    const junk = `${i === 0 ? "" : PAD}${i}`;
    if (i === 0) {
      keep = readdirSync(dir).expect("listing")[0];
    }
    if (junk.length === 1000) {
      console.log("never");
    }
  }
  report("expect", keep);
};

const viaOrReturn = (dir: string): Result<i32, i32> => {
  let keep = "unset";
  for (let i = 0; i < 3; i++) {
    const junk = `${i === 0 ? "" : PAD}${i}`;
    if (i === 0) {
      keep = readdirSync(dir).orReturn()[0];
    }
    if (junk.length === 1000) {
      console.log("never");
    }
  }
  report("orReturn", keep);
  return Ok(0);
};

export const test = (): number => {
  mkdirSync("build").isOk();
  const dir = "build/cg_sec_readdir_pass_unwrap";
  mkdirSync(dir).isOk();
  if (writeFileSync(`${dir}/alpha_first_entry`, "a").isErr()) {
    return 1;
  }
  viaUnwrapOr(dir);
  viaExpect(dir);
  viaOrReturn(dir).isOk();
  return 0;
};
