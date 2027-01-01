// An object literal typed as an imported, method-bearing `Shape` would carry
// none of its methods under Node, so it is refused.
import { Shape } from "./shape";

export const main = (): void => {
  const s: Shape = { side: 3 };
  console.log(s.side);
};
