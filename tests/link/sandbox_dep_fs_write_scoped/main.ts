// WP40 §2a, at run time: `pkg_writer` is granted `fs.write` beneath `./out`,
// and writes the path the program's first argument names. Under `--sandbox`
// (tests/run.js) a path inside the directory is written and one outside is
// refused by Landlock; with no argument it writes nothing and exits 0.
import { writeMark } from "pkg_writer";

export const main = (): i32 => {
  const args = process.argv;
  if (args.length < 2) {
    return 0;
  }
  const mark = writeMark(args[1]);
  if (mark < 0) {
    console.error(`cannot write ${args[1]}: errno ${-mark}`);
    return 1;
  }
  console.log(mark);
  return 0;
};
