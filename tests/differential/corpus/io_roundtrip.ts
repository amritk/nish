// writeFileSync truncates, appendFileSync appends, readFileSync reads the whole file.
const lines = (n: number): string => {
  let s = "";
  for (let i = 0; i < n; i++) {
    s = `${s}line ${i}\n`;
  }
  return s;
};

export const main = (): number => {
  const path = "build/test/differential/io_roundtrip.txt";
  if (writeFileSync(path, "hello\n").isErr() || appendFileSync(path, "wörld\n").isErr()) {
    return 1;
  }
  const text = readFileSync(path).unwrapOr("");
  console.log(text.length);
  console.log(text);
  console.log(text === "hello\nwörld\n");
  if (writeFileSync(path, lines(5)).isErr()) {
    return 1;
  }
  const again = readFileSync(path).unwrapOr("");
  console.log(again.length);
  console.log(again === lines(5));
  for (let i = 0; i < 3; i++) {
    if (appendFileSync(path, `${i * i}|`).isErr()) {
      return 1;
    }
  }
  console.log(readFileSync(path).unwrapOr(""));
  if (writeFileSync(path, "").isErr()) {
    return 1;
  }
  console.log(readFileSync(path).unwrapOr("").length);
  if (writeFileSync(path, "日本語").isErr()) {
    return 1;
  }
  const utf = readFileSync(path).unwrapOr("");
  console.log(utf.length);
  console.log(utf + "!");
  return 0;
};
