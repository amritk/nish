// WP99 S8: `malloc` is a function of the C library, so a variable of the name
// would bind its code as data.
declare const malloc: i32;

export const main = (): i32 => {
  return malloc;
};
