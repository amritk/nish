declare const table: CAddress
declare function peek(p: CPtr): i32

export const level = (): i32 => peek(table)
