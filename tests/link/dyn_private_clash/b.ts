import { Dyn } from "nish:dyn"

interface Shape {
  label: string
  area(): string
}

class Line implements Shape {
  label: string

  constructor(label: string) {
    this.label = label
  }

  area(): string {
    return `line ${this.label}`
  }
}

class Square implements Shape {
  label: string
  corner: string

  constructor(label: string, corner: string) {
    this.label = label
    this.corner = corner
  }

  area(): string {
    return `square ${this.label}${this.corner}`
  }
}

const shown = (shape: Dyn<Shape>): string => shape.area()

export const other = (square: boolean): string =>
  square ? shown(new Square("b", "c")) : shown(new Line("a"))
