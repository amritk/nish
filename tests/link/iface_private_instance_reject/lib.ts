interface I<T> {
  extra: string
  value: T
}

export const read = (it: I<i32>): i32 => it.value + toI32(it.extra.length)

export const own = (): i32 => {
  const it: I<i32> = { extra: "ab", value: 1 }
  return read(it)
}
