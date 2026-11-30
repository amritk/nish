// `nish/net/router`'s steps: the ids `Router.step` names, what `Router.use`
// binds them to, and the set `Router.steps` answers for each thing `match`
// can answer — a route, `ROUTER_METHOD_NOT_ALLOWED`, and every other code,
// which reads as `ROUTER_NOT_FOUND`'s.
import {
  ROUTER_BAD_ESCAPE,
  ROUTER_FULL,
  ROUTER_MAX_STEPS,
  ROUTER_METHOD_NOT_ALLOWED,
  ROUTER_NOT_FOUND,
  RouteHandle,
  Router,
  RouterLimits,
} from "nish/net/router";
import { Suite } from "nish/testing";

export const stepChecks = (t: Suite): void => {
  const r = new Router(new RouterLimits());
  const home: RouteHandle = r.addRoute("GET", "/");
  const user: RouteHandle = r.addRoute("GET", "/users/:id");
  const echo: RouteHandle = r.addRoute("POST", "/echo");
  t.eqI32("a table with no step binds none to a route", r.steps(user.id), toI32(0));
  t.eqI32("nor to the requests no route matches", r.steps(ROUTER_NOT_FOUND), toI32(0));
  const id: i32 = r.step();
  const auth: i32 = r.step();
  const tag: i32 = r.step();
  t.eqI32("steps are named 0, 1, 2 in the order asked for", id * 100 + auth * 10 + tag, toI32(12));
  r.use(home, id);
  r.use(user, id);
  r.use(echo, id);
  r.use(user, auth);
  r.use(user, auth);
  r.use(r.notFound(), tag);
  r.use(r.methodNotAllowed(), id);
  t.eqI32("a route answers one bit per step bound to it, a step bound twice once", r.steps(user.id), toI32(3));
  t.eqI32("a route bound to one step answers its bit alone", r.steps(home.id), toI32(1));
  t.eqI32("405 answers the steps bound to ROUTER_METHOD_NOT_ALLOWED", r.steps(ROUTER_METHOD_NOT_ALLOWED), toI32(1));
  t.eqI32("404 answers the steps bound to ROUTER_NOT_FOUND", r.steps(ROUTER_NOT_FOUND), toI32(4));
  t.eqI32("any other code answers the same as 404", r.steps(ROUTER_BAD_ESCAPE), toI32(4));
  t.eqI32("an index past the table answers no step", r.steps(echo.id + 1), toI32(0));
  const other = new Router(new RouterLimits());
  const elsewhere: RouteHandle = other.addRoute("GET", "/");
  t.eqBool("another router's handle binds nothing", r.use(elsewhere, auth), false);
  t.eqI32("so the route with its index keeps its steps", r.steps(elsewhere.id), toI32(1));
  const refused: RouteHandle = r.addRoute("GET", "/");
  t.eqBool("nor does one holding a refusal code", r.use(refused, id), false);
  t.eqBool("a route the router added answers added()", home.added() && elsewhere.added(), true);
  t.eqBool("a refused pattern's handle does not", refused.added(), false);
  t.eqBool("nor do the 404 and 405 handles", r.notFound().added() || r.methodNotAllowed().added(), false);
  const later: i32 = r.add("GET", "/later");
  t.eqI32("a route added after the steps starts bound to none", r.steps(later), toI32(0));

  const full = new Router(new RouterLimits());
  let last: i32 = -1;
  for (let k: i32 = 0; k < ROUTER_MAX_STEPS; k++) {
    last = full.step();
  }
  t.eqI32(`${ROUTER_MAX_STEPS} steps fit, the last named ${ROUTER_MAX_STEPS - 1}`, last, ROUTER_MAX_STEPS - 1);
  t.eqI32("one more is refused with ROUTER_FULL", full.step(), ROUTER_FULL);
  const top: RouteHandle = full.addRoute("GET", "/");
  full.use(top, last);
  full.use(top, toI32(0));
  t.eqI32("the highest step's bit keeps the set positive", full.steps(top.id), (1 << last) | 1);
};
