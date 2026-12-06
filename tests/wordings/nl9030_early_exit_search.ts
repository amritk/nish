// NL9030: a search that leaves at the first match names the `nish:simd` rewrite with the array, the needle and the lane count.
export const find = (bytes: u8[], c: u8): i32 => {
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === c) {
      return i;
    }
  }
  return -1;
};

export const main = (): number => {
  console.log(find([1, 2, 3], 2));
  return 0;
};
