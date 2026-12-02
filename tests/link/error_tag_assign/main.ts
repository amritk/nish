// An error class's `name` is its tag (NL2843): it is assigned nowhere but its
// own initialiser, so an assignment in a constructor or outside one is
// refused, even where the field is not `readonly`.
class Renamed implements Error {
  name: string = "Renamed"
  readonly message: string
  readonly cause: Error | null = null
  constructor(message: string) {
    this.message = message
    this.name = "Other"
  }
}

export const main = (): void => {
  const r = new Renamed("renamed")
  r.name = "Again"
  console.log(r.name)
}
