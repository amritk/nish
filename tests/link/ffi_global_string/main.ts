// WP99 S8: a `char *` variable is a `CPtr`. A `string` would be copied out at
// each read, from memory C may have freed since the last one.
declare const version: string;

export const main = (): i32 => {
  return version.length;
};
