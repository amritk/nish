// A `!` on anything but a field read is refused: here a nullable local, which
// narrowing (`if (s !== null)`) proves instead.
export const main = (): void => {
  const s: string | null = null
  console.log(s!)
}
