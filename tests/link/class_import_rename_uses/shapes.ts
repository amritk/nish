export interface Named {
  id: i32
}

export class Row {
  id: i32 = 0
  tag: string = "none"
}

export class Box<T> {
  value: T

  constructor(value: T) {
    this.value = value
  }
}
