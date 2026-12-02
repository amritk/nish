// --deterministic refuses `fs.write` (NL3052), even though writing is an effect:
// whether it succeeds is the file system's answer.
export const main = (): number => {
  return writeFileSync("out.txt", "x").isOk() ? 0 : 1;
};
