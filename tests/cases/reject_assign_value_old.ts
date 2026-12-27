// A store read as a value in a statement that reads the same name before it.
// The rewrite moves the store up, past that read, so the message says to keep
// the old value. The last three read nothing first that the move would change.

export const main = (): void => {
  const xs = [0, 0, 0]
  let i = 0
  let x = 1
  xs[i] = i = 2
  x += x = 3
  x = x + (x = 4)
  if (i < (i = 1)) x = 0
  if (x > 0 && i < (i = 2)) x = 0
  x = x + x++
  x = x = 6
  x = i + (x = 7)
  x = (x = 8) + x
  console.log(x + i + xs[0])
}
