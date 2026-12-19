// The playground's first program: a function, a loop and a template string.
// Edit it and run it again; nothing leaves the page.

const greet = (name: string, times: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < times; i++) {
    parts.push(`hello, ${name}`)
  }
  return parts.join("; ")
}

export const main = (): void => {
  console.log(greet("playground", 2))
  const squares: string[] = []
  for (let n: i32 = 1; n <= 5; n++) {
    squares.push(`${n * n}`)
  }
  console.log(`squares: ${squares.join(" ")}`)
}
