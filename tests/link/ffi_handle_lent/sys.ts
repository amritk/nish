// WP89 S5b: the binding module, as `std/gpu/sys.ts` is. Each object but the
// instance is opened from its parent's pointer, and a write takes both the
// device and the buffer.
export declare class Instance {}
export declare class Device {}
export declare class Buffer {}
export declare function instance_open(id: i32): Instance | null
export declare function instance_close(i: Instance): void
export declare function device_open(i: Instance): Device | null
export declare function device_close(d: Device): void
export declare function buffer_open(d: Device, size: i32): Buffer | null
export declare function buffer_write(d: Device, b: Buffer, v: i32): i32
export declare function buffer_close(b: Buffer): void
export declare function closed_count(): i32
export declare function closed_at(i: i32): i32
export declare function live_count(): i32
