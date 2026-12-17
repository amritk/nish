// The module that registers `visit`, which reads past its array on C's
// third call.
declare function cb_each(n: i32, f: (i: i32) => void): void

const values: readonly i32[] = [10, 20]

const visit = (i: i32): void => {
  console.log(`value ${values[i]}`)
};

export const visitThree = (): void => {
  cb_each(3, visit)
}
