export class Route {
  readonly method: string
  readonly pattern: string
  constructor(method: string, pattern: string) {
    this.method = method
    this.pattern = pattern
  }
}

/** The fault in `pattern` for a route of one parameter: it needs exactly one `:` segment. */
export const arityFault = (pattern: string): string => {
  let count = 0
  for (let i = 0; i < pattern.length; i++) {
    if (pattern.charCodeAt(i) === 58) {
      count++
    }
  }
  return count === 1 ? "" : `route: ${pattern} has ${count} parameters, not 1`
}

const checkArity = (pattern: string): void => {
  const fault: string = arityFault(pattern)
  if (fault.length > 0) {
    panic(fault)
  }
}

/** A route of one parameter. */
export const route1 = (method: string, pattern: string): Route => {
  checkArity(pattern)
  return new Route(method, pattern)
}
