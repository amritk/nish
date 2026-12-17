// C never calls back into Nish: a capture-free arrow in value position is a
// function reference, an `i32` tag its dispatcher switches on rather than an
// address, so it cannot be handed to a declared C function, and a `CPtr`
// parameter does not make one into an address.
declare function atexit(f: CPtr): i32;

export const main = (): i32 => atexit((): void => {});
