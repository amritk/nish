import { Dyn } from "nish:dyn"

class Label {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
}

interface Scale {
  by: i32
}

interface Tone {
  pitch(): i32
}

class Bell implements Tone {
  hertz: i32 = 440
  pitch(): i32 {
    return this.hertz
  }
}

interface Shape {
  label(): Label
  labels(): Label[]
  nested(inner: boolean): Label | null
  scaled(scale: Scale): i32
  tone(): Dyn<Tone>
}

class Square implements Shape {
  side: i32 = 2
  label(): Label {
    return new Label(this.side)
  }
  labels(): Label[] {
    return [new Label(4), new Label(5)]
  }
  nested(inner: boolean): Label | null {
    return inner ? new Label(6) : null
  }
  scaled(scale: Scale): i32 {
    return this.side * scale.by
  }
  tone(): Dyn<Tone> {
    return new Bell()
  }
}

class Dot implements Shape {
  name: string = "dot"
  label(): Label {
    return new Label(1)
  }
  labels(): Label[] {
    return []
  }
  nested(inner: boolean): Label | null {
    return null
  }
  scaled(scale: Scale): i32 {
    return scale.by
  }
  tone(): Dyn<Tone> {
    return new Bell()
  }
}

export const shape = (square: boolean): Dyn<Shape> => (square ? new Square() : new Dot())
