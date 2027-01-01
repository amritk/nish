// A `RouterLimits` no table could work with is a mistake in the program: the
// table is refused, `whyRefused` names the field and the range it must lie in,
// and nothing panics. A refused table takes no route and matches none, whatever
// the limit was.
import { httpFieldBytes } from "nish/net/http-fields";
import { ROUTER_FULL, ROUTER_NOT_FOUND, Router, RouterLimits } from "nish/net/router";

const show = (what: string, limits: RouterLimits): void => {
  const router = new Router(limits);
  const method: u8[] = httpFieldBytes("GET");
  const target: u8[] = httpFieldBytes("/a");
  const params: i32[] = [];
  const added: i32 = router.add("GET", "/a");
  const found: i32 = router.match(method, 0, toI32(method.length), target, 0, toI32(target.length), params);
  console.log(`${what}: "${router.whyRefused()}"`);
  console.log(`  full ${added === ROUTER_FULL}, not found ${found === ROUTER_NOT_FOUND}, routes ${router.routes()}`);
};

export const main = (): i32 => {
  show("the defaults", new RouterLimits());
  const segments = new RouterLimits();
  segments.maxSegments = 0;
  show("no segment", segments);
  const routes = new RouterLimits();
  routes.maxRoutes = -1;
  show("a negative count of routes", routes);
  const params = new RouterLimits();
  params.maxParams = 2147483647;
  show("too many parameters", params);
  return 0;
};
