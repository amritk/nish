// WP99 S25: `CAddress` names a C array, whose address is fixed, so it is the
// type of a `declare const` and of nothing else.
declare let moved: CAddress
declare const maybe: CAddress | null
declare const many: Array<CAddress>
declare const typed: CAddress<Nope>
declare const counted: CAddress<i32, string>
declare function take(p: CAddress): void
declare function give(): CAddress
declare const both: CAddress & CPtr
type CAddress = CPtr

const echo = (p: CAddress): i32 => 0

export const main = (): i32 => 0
