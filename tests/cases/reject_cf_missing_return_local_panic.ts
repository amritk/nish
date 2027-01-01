// `panic` here is a local function that returns, so calling it does not end
// the path: `f` falls off its end without an `i32`. Only the builtin `panic`
// lets a non-`void` function end with one.
const f = (): i32 => {
  const panic = (message: string): void => {
    console.log(message);
  };
  panic("ignored");
};

export const test = (): i32 => f();
