import { word } from "./word"

declare function scale(n: i32): i32

export const greet = (name: string): string => `${word()} ${name}`
export const scaled = (n: i32): i32 => scale(n)
