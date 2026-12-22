// NL2908: An object literal typed as an interface that declares methods would have none of them under Node.
interface Shape {
  sides: i32;
  area(): i32;
}
export const main = (): i32 => {
  const s: Shape = { sides: 4 };
  return s.sides;
};
