// `new` zero-fills a C struct, so no initializer runs, a call included.
const one = (): i32 => 1;

declare class Counter {
  n: i32 = one();
}

export const main = (): i32 => 0;
