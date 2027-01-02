// The opaque C cell a `Lease` holds, and the C caller of the header.
export declare class Cell {}
export declare function cell_open(n: i32): Cell | null
export declare function cell_read(c: Cell): i32
export declare function cell_close(c: Cell): void
export declare function probe(n: i32): i32
