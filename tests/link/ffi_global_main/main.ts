// WP99 S8: the start-up code defines `main`, so no C variable has that name.
declare const main: i32;

export const read = (): i32 => main;
