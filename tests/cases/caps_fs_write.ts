// WP35: `writeFileSync` is `fs.write`, reached from `main` through `save`.
// The file is read back with `readFileSync`, which is `fs.read` and a second
// witness of its own, so one function carries two capabilities and the report
// lists them in the fixed order.
const save = (path: string, text: string): boolean => writeFileSync(path, text).isOk();

export const main = (): number => {
  const path = "build/test/caps_fs_write.txt";
  if (!save(path, "written\n")) {
    return 1;
  }
  console.log(readFileSync(path).unwrapOr(""));
  return 0;
};
