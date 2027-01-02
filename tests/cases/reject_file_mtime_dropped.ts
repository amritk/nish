// A `Result` that carries an errno cannot be dropped on the floor.
export const main = (): number => {
  fileMtime(0);
  return 0;
};
