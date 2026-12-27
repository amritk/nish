// A string is no enum, though a string enum's members are written as text.
const count = (name: string): i32 => enumCount(name);

export const test = (): i32 => count("left");
