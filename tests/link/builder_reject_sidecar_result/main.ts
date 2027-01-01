// An exported function that answers an array of builders: the host has no scope
// that would free them.
import { Builder, builder } from "nish:string"

export const lines = (): Builder[] => [builder()]

export const main = (): i32 => 0
