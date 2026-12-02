// A numeric enum is not an error type (NL2831): only a string enum member has
// a text for its `new Error` link to carry.
enum Port {
  Http = 80,
}

export const main = (): void => {
  const a = new Error("connect failed", { cause: Port.Http })
  console.log(a.message)
}
