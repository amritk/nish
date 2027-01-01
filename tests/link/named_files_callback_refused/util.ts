// Not named on the command line, so no host is offered `visit`; C is given it.
export const visit = (i: i32): void => {
  if (i < 0) {
    panic("negative")
  }
  console.log(`visited ${i}`)
}
