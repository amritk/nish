// A fraction does not fit an `i32` field: in f64 mode, where a bare `2.5` is an
// `f64`, the field's type still reaches the literal and refuses it (#4503).
interface IoError {
  code: i32;
  path: string;
}

export const main = (): i32 => {
  const problem: IoError = { code: 2.5, path: "/tmp" };
  return problem.code;
};
