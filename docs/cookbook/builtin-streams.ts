const report = (problem: string): void => {
  console.error(problem)
  write("progress: ")
  writeError(problem)
}

const load = (path: string): i32 => {
  const text = readFileSync(path)
  if (text.isErr()) {
    panic(`cannot read ${path}`)
  } else {
    return text.value.length
  }
}
