// `readFileSync` is a file read, which WP79 S3 ports: until then an
// x86_64-w64-windows-gnu build is refused at the call, naming the stage.
export const main = (): void => {
  const text = readFileSync("notes.txt")
  console.log(text.ok ? text.value : "none")
}
