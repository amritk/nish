// An optional field whose type admits `null` may hold `null`, so a `!` on its
// read would assert what the checker cannot prove.
class Opts {
  note?: string | null = null
}

export const main = (): void => {
  const o: Opts = {}
  console.log(o.note!)
}
