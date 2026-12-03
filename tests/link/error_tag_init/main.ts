// An error class's `name` is its tag (NL2843): its initialiser is the class's
// own name, so one that names another class is refused.
class Wrong implements Error {
  readonly name: string = "Other"
  readonly message: string = "wrong"
  readonly cause: Error | null = null
}

export const main = (): void => {
  console.log(new Wrong().name)
}
