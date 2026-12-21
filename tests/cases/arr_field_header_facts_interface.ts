// An array an interface field holds gets none of the header facts a class
// field's array pointer carries (`arrayLoadFacts`, src/analysis/attributes.ts): an
// interface value's layout is shared by every object that satisfies it, so its
// field load stays a plain tagged `load ptr`.
interface Bag {
  xs: i32[]
}

const total = (b: Bag): i32 => {
  let sum: i32 = 0
  for (let k: i32 = 0; k < toI32(b.xs.length); k++) {
    sum += b.xs[k]
  }
  return sum
}

export const main = (): void => {
  const b: Bag = { xs: [1, 2, 3, 4] }
  console.log(total(b))
}
