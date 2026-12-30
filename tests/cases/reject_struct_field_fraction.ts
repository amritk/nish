// A fraction does not fit an `i32` field, and the message names the field's type
// rather than the number mode (#4503).
interface IoError {
  code: i32;
  path: string;
}

export const main = (): i32 => {
  const problem: IoError = { code: 2.5, path: "/tmp" };
  return problem.code;
};
