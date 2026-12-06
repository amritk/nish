// NL2856 and NL2857 carry a `review` edit in --json, never a `fix`: two
// branches or arms that are the same are likelier a slip than a choice, so
// the edit that keeps one of them is offered for a person to accept. A
// condition with a call in it gets no edit, since dropping it drops the call.
const pick = (n: i32): i32 => {
  if (n > 3) {
    return 1
  } else {
    return 1
  }
}

const probe = (): boolean => true

const called = (): i32 => {
  if (probe()) {
    return 2
  } else {
    return 2
  }
}

const low = (n: i32): i32 => (n > 2 ? n & 1 : n & 1)

export const main = (): void => {
  console.log(`${pick(1)} ${called()} ${low(4)}`)
}
