const firstPair = (limit: i32, target: i32): i32 => {
  outer: for (let i = 0; i < limit; i++) {
    for (let j = 0; j < limit; j++) {
      if (j > i) {
        continue outer
      }
      if (i * j === target) {
        break outer
      }
    }
  }
  return 0
}
