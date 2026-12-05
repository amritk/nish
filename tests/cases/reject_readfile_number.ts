const f = (): Result<string, i32> => {
  return readFileSync(1);
};
