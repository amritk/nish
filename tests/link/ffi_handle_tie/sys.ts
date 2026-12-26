// WP99 D10: the binding module. Each object but the instance is opened from its
// parent's pointer.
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
/** A C struct a program fills in with a device's pointer. */
export declare class BufferDesc {
  device: Device | null
  size: i32
}
export declare function desc_fill(desc: BufferDesc, d: Device): void
export declare function buffer_open_desc(desc: BufferDesc): Buffer | null
