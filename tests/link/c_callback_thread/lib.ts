// The module that registers `visit`: C reaches it through `cb_on_thread`.
declare function cb_on_thread(f: (i: i32) => void): void

const visit = (i: i32): void => {
  console.log(`visited ${i}`)
};

export const visitOnThread = (): void => {
  cb_on_thread(visit)
}
