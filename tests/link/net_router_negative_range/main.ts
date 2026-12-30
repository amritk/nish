// A method or target range outside its buffer is a mistake in the caller:
// `match` answers `ROUTER_NOT_FOUND` before it reads a byte of either, and so
// before the exact-path table's unchecked comparison can be reached with a range
// outside the array (docs/security/router.md, ROUTE-12).
//
// The route is static and seven bytes long, so the range 0 to 8 is one the
// table would otherwise be asked about: without the check, the lookup would
// hash a byte past the end.
import { httpFieldBytes } from "nish/net/http-fields";
import { ROUTER_NOT_FOUND, Router, RouterLimits } from "nish/net/router";

export const main = (): i32 => {
  const router = new Router(new RouterLimits());
  router.add("GET", "/health");
  router.add("GET", "/health/deep");
  const method: u8[] = httpFieldBytes("GET");
  const target: u8[] = httpFieldBytes("/health");
  const m: i32 = toI32(method.length);
  const t: i32 = toI32(target.length);
  const params: i32[] = [];
  console.log(`a range inside its buffer answers route ${router.match(method, 0, m, target, 0, t, params)}`);
  const missed = (what: string, route: i32): void => {
    console.log(`${what} is not found: ${route === ROUTER_NOT_FOUND}`);
  };
  missed("a target range one byte past its buffer", router.match(method, 0, m, target, 0, t + 1, params));
  missed("a target range that starts before it", router.match(method, 0, m, target, -1, t, params));
  missed("a target range that ends before it starts", router.match(method, 0, m, target, 3, 2, params));
  missed("a method range one byte past its buffer", router.match(method, 0, m + 1, target, 0, t, params));
  missed("a method range that starts before it", router.match(method, -1, m, target, 0, t, params));
  missed("the tree alone, a target range that starts before it", router.matchTree(method, 0, m, target, -1, t, params));
  missed("the tree alone, a target range that ends past it", router.matchTree(method, 0, m, target, 0, t + 1, params));
  console.log(`and the next range inside answers route ${router.match(method, 0, m, target, 0, t, params)}`);
  return 0;
};
