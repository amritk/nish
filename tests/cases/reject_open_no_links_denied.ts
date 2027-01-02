// `fileOpenNoLinks` is `fs.read`, as `fileOpen` is, so a policy that denies it
// refuses the program before any IR is written (NL2459).
export const main = (): i32 => fileOpenNoLinks("package.json").unwrapOr(-1);
