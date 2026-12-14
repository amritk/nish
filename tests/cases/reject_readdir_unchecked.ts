// The result is `Result<string[], i32>`; its error has to be handled before
// its `value` is read, the same rule every `Result` answers to. An unreadable
// directory would otherwise read a list that is not there.
const f = (dir: string): number => {
  const names = readdirSync(dir);
  return names.value.length;
};
