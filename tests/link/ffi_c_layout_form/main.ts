// WP99 S6: every way a C layout can be spelled wrong, each refused where it is
// written. A layout read as another one would be C reading the wrong bytes.
declare class NoBytes implements CAligned {
  a: i32
}

declare class NotPower implements CAligned<12> {
  a: i32
}

declare class PastPage implements CAligned<8192> {
  a: i32
}

declare class NotWhole implements CSized<8.5> {
  a: i32
}

declare class Below implements CSized<-8> {
  a: i32
}

declare class NoOffset {
  a: CAt<i32>
}

declare class NamedOffset {
  a: CAt<i32, "8">
}

declare class NoWidth {
  a: CBits<u32>
}

declare class RealBits {
  a: CBits<f32, 3>
}

declare class NoBits {
  a: CBits<u8, 0>
}

declare class TooWide {
  a: CBits<u8, 9>
}

declare class FarBit {
  a: CBits<u8, 1, 1073741824>
}

// The third argument of `CBits` is its place, so `CAt` does not wrap one.
declare class Wrapped {
  a: CAt<CBits<u32, 3>, 0>
}

// `inner` starts where the pointer's last bytes are.
declare class Shared {
  link: CAt<CPtr | null, 0>
  inner: CAt<i32, 4>
}

declare class Holder {
  link: CPtr | null
}

declare class SharedInside {
  bits: CBits<u32, 1, 63>
  holder: CAt<Holder, 0>
}

declare class TooSmall implements CSized<4> {
  a: f64
}

declare class Ragged implements CSized<6> {
  a: i32
}

declare class Hidden implements CPacked {}

// Two that hold: neighbours that touch, and two pointer-free members sharing.
declare class Neighbours {
  link: CAt<CPtr | null, 0>
  after: CAt<i32, 8>
  same: CAt<f32, 8>
}

export const main = (): i32 => new Neighbours().after
