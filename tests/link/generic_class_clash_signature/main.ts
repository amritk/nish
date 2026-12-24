// `generic_class_clash` with both instantiations made by a signature, so both
// exist before bodies are checked: the templates are qualified before any
// signature is collected (WP57 S3d), so the two never share a symbol.
import { fa, ma } from "./a";

class Box<T> {
  v: T;

  constructor(v: T) {
    this.v = v * 2;
  }

  get(): T {
    return this.v;
  }
}

const fb = (b: Box<i32>): i32 => b.get();

export const main = (): i32 => fa(ma()) + fb(new Box<i32>(1));
