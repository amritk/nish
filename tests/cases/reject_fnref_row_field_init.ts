// WP51 stage 1, §2.3 store row "a field initializer": the function a field's
// initializer names is held to the field's function type, as an assignment in
// the constructor is.
type F = (x: i32) => i32

const wide = (x: i32, y: i32): i32 => x + y

class Box {
  f: F = wide
}

export const main = (): void => {
  console.log(`${new Box().f(10)}`)
}
