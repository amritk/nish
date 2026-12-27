enum Suit {
  Clubs,
  Hearts,
}

enum Level {
  Low = 10,
  Mid = 20,
  High = 40,
}

const suit = (s: Suit): i32 => enumOrdinal(s)

const weight = (level: Level): i32 => {
  const weights: i32[] = [1, 5, 25]
  return weights[enumOrdinal(level)]
}

const levels = (level: Level): i32 => enumCount(level)

export const main = (): number => {
  console.log(`${suit(Suit.Hearts)} ${weight(Level.Mid)} ${levels(Level.Low)}`)
  return 0
}
