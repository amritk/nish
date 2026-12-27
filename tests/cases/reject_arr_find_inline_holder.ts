// The array is two records down in what the function is passed.
interface P {
  x: i32
}

interface Team {
  peers: P[]
}

interface League {
  team: Team
}

const clobber = (ps: P[]): void => {
  if (ps.length > 0) {
    ps[0] = { x: 9 }
  }
}

const clobberTeam = (league: League): void => {
  clobber(league.team.peers)
}

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }]
  const league: League = { team: { peers: ps } }
  const p = ps.find((p) => {
    clobberTeam(league)
    return p.x === 1
  })
  return p === undefined ? 0 : p.x
}
