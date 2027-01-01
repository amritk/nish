enum Level {
  Low = 10,
}

export const main = (): i32 => enumOrdinal(Level.Low, Level.Low);
