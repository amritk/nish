// Reading a file that does not exist answers an `Err`; the program ends on it with 1.
export const main = (): number => {
  console.log("start");
  const text = readFileSync("build/test/differential/does-not-exist.txt");
  if (text.isErr()) {
    console.log("missing");
    return 1;
  }
  console.log(text.value.length);
  return 0;
};
