// The closure is reached through a field, so no local names it.
interface P {
  x: i32
}

interface Hook {
  run: () => void
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const hook: Hook = {
    run: (): void => {
      clobber(ps)
    }
  }
  const p = ps.find((p) => {
    hook.run()
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
