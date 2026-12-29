// A loop that hands a file's `Result` to a function which returns it and stores
// the text it carries. That the function hands its parameter back says nothing
// about the text inside, so the loop's passes keep their memory, and the text an
// early pass read is still there after the later ones.
class Shelf {
  last: string = ""
}

const noted = (shelf: Shelf, read: Result<string, i32>, keeps: boolean): Result<string, i32> => {
  if (keeps) shelf.last = read.unwrapOr("")
  return read
}

const readBack = (shelf: Shelf, path: string): i32 => {
  let count = 0
  for (let i = 0; i < 4; i++) {
    if (writeFileSync(path, `word ${i}`).isErr()) return -1
    const read = readFileSync(path)
    if (noted(shelf, read, i === 1).isOk()) count++
  }
  return count
}

export const main = (): i32 => {
  const shelf = new Shelf()
  console.log(readBack(shelf, "build/test/arr_sort_loop_payload.txt"))
  console.log(shelf.last)
  return 0
}
