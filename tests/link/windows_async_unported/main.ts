import { sleep } from "nish:async"

// The `nish:async` executor is what WP79 S4 ports, with the network: until
// then an x86_64-w64-windows-gnu build is refused at the call, naming the
// stage. The files, environment, terminal and processes (S3) link.
export const main = async (): Promise<void> => {
  await sleep(1)
  const text = readFileSync("notes.txt")
  console.log(text.ok ? text.value : "none")
}
