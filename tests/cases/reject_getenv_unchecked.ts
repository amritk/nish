// `getenv` answers `string | null`, and the null half is the point: an unset
// variable is not an empty string. So the result has to be narrowed before it
// is used, exactly as `readdirSync`'s is (`reject_readdir_unchecked`).
export const main = (): number => {
  return getenv("CC").length;
};
