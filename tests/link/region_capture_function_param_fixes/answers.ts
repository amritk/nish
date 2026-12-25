// The functions `main.ts` hands in, one for each type of answer the message
// covers.
export enum Color {
  Red,
  Green,
}

export const twice = (n: i32): i32 => n * 2
export const isBig = (n: i32): boolean => n > 10
export const paint = (n: i32): Color => (n > 10 ? Color.Green : Color.Red)
