// A private `Node`, which `main.ts` never sees.
class Node {
  label: string = "a"
}

export const label = (): string => new Node().label
