// WP99 S19: a small C++ class library, called through the module and the shim
// `nish c-import --lang c++` wrote from its header. Every C++ exception comes
// back as the `Err` of the call that threw it, and the next call starts clean.
import {
  Box,
  Box_across,
  Box_alive,
  corners,
  newBox_Box_ref,
  newBox_const_char_ptr,
  newBox_int_int,
  SHAPE_SIDES,
  Unit_Inch,
  wider,
} from "./shapes"

const report = (what: string, result: Result<void, string>): void => {
  console.log(`${what}: ${result.isErr() ? result.error : "ok"}`)
}

const area = (box: Box): f64 => box.area().unwrapOr(toF64(-1))

const useBoxes = (): Result<void, string> => {
  using box = newBox_int_int(3, 4).orReturn()
  using square = newBox_const_char_ptr("5").orReturn()
  console.log(`areas ${area(box)} ${area(square)}, alive ${Box_alive().unwrapOr(toI64(-1))}`)
  console.log(`wider ${wider(square, box).unwrapOr(-1)}`)
  console.log(`equal ${box.equals(square).orReturn()}, less ${box.lessThan(square).orReturn()}`)

  using copy = newBox_Box_ref(square).orReturn()
  console.log(`a copy is equal ${copy.equals(square).orReturn()}, ${Box_across(copy, box).orReturn()} across`)
  console.log(`alive ${Box_alive().orReturn()}`)

  report("grow by 1", box.grow_int(1))
  report("grow by -5", box.grow_int(-5))
  report("grow by an inch", square.grow_int_Unit(1, Unit_Inch))
  console.log(`areas ${area(box)} ${area(square)}`)
  report("fail", box.fail())

  const rambled = box.ramble()
  if (rambled.isErr()) {
    console.log(`ramble: ${rambled.error.length} bytes, whole characters ${rambled.error.endsWith("é")}`)
  }

  console.log(`label ${box.label().orReturn() ?? "(none)"}`)
  report("rename", box.rename("a box"))
  report("rename to a NUL", box.rename("a\u0000b"))
  console.log(`label ${box.label().orReturn() ?? "(none)"}`)
  report("reset", box.reset())
  console.log(`area ${area(box)}`)
  return Ok()
}

const makeSides = (width: i32, height: i32): Result<void, string> => {
  using box = newBox_int_int(width, height).orReturn()
  return box.reset()
}

const makeSquare = (text: string): Result<void, string> => {
  using box = newBox_const_char_ptr(text).orReturn()
  return box.reset()
}

const copyOf = (box: Box): Result<void, string> => {
  using copy = newBox_Box_ref(box).orReturn()
  return copy.reset()
}

export const main = (): i32 => {
  report("boxes", useBoxes())
  console.log(`alive ${Box_alive().unwrapOr(toI64(-1))}`)

  report("new Box(-1, 2)", makeSides(-1, 2))
  report("new Box(\"wide\")", makeSquare("wide"))

  console.log(`corners ${corners(toU32(SHAPE_SIDES)).unwrapOr(toU32(0))}`)
  const three = corners(3)
  console.log(`corners: ${three.isErr() ? three.error : "ok"}`)

  using empty = new Box()
  report("a copy of an empty handle", copyOf(empty))
  report("an empty handle", empty.reset())
  return 0
}
