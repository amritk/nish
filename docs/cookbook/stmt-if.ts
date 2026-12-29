const abs = (x: i32): i32 => {
  if (x < 0) {
    return -x
  }
  return x
}

const pick = (flag: boolean, a: i32, b: i32): i32 => {
  let r = 0
  if (flag) {
    r = a
  } else {
    r = b
  }
  return r
}
