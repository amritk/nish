/**
 * The program docs/guide/using-nish/releasing-binaries.md releases: it prints
 * the machine it was built for, so each of the four binaries says which it is.
 * `node tests/run.js cross_link` builds it with that page's own commands.
 */
export const main = (): i32 => {
  console.log(`hello from ${process.platform} ${process.arch}`);
  return 0;
};
