// Classes that `named.ts` decodes, each in one place, so
// that no other use makes the compiler walk what the class holds.
export class Leaf {
  n: i32 = 0;
}

export class Returned {
  m: Map<string, i32> = new Map<string, i32>();
  leaf: Leaf = new Leaf();
}

export class Kept {
  m: Map<string, u32> = new Map<string, u32>();
  leaf: Leaf = new Leaf();
}

export class Mentioned {
  m: Map<string, boolean> = new Map<string, boolean>();
  leaf: Leaf = new Leaf();
}
