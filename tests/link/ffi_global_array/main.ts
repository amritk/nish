// WP99 S8: a Nish array is a header C never writes, so an array variable is
// reached through a C function.
declare const table: i32[];

export const main = (): i32 => {
  return table.length;
};
