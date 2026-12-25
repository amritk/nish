// In no `node_modules`: every package that uses it loads it by a relative import.
export const pick = (n: i32): i32 => (n > 0 ? n : 1);

const lengthOf = (path: string): i32 => {
  const page = readFileSync(path);
  return page.ok ? page.value.length : 0;
};

export const measure = (path: string): i32 => lengthOf(path);
