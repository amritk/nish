// `fsmBuild` refuses a state no path of rules leads to as `UnreachableState`: a
// state with no rule into it, and a pair that only leads to each other. The same
// lists build when unreachable states are allowed, and the machine still steps.
import { FsmBuildError, FsmRule, fsmBuild } from "nish/fsm";

enum Room { Hall, Study, Attic, Roof }
enum Way { Up, Down }
enum Out { None, Creak }

export const fsmUnreachableChecks = (): i32 => {
  const rules: FsmRule<Room, Way, Out>[] = [
    { from: Room.Hall, event: Way.Up, to: Room.Study, effect: Out.Creak },
    { from: Room.Study, event: Way.Down, to: Room.Hall, effect: Out.None },
  ];
  // No rule names the attic or the roof.
  const unnamed = fsmBuild(rules, Room.Hall, false);
  if (unnamed.ok || unnamed.error !== FsmBuildError.UnreachableState) {
    return 6;
  }
  rules.push({ from: Room.Attic, event: Way.Up, to: Room.Roof, effect: Out.Creak });
  rules.push({ from: Room.Roof, event: Way.Down, to: Room.Attic, effect: Out.None });
  const cut = fsmBuild(rules, Room.Hall, false);
  if (cut.ok || cut.error !== FsmBuildError.UnreachableState) {
    return 1;
  }
  const loose = fsmBuild(rules, Room.Hall, true);
  if (!loose.ok) {
    return 2;
  }
  const attic = loose.value.step(Room.Attic, Way.Up);
  if (!attic.ok || loose.value.next(attic.value) !== Room.Roof) {
    return 3;
  }
  // One rule joins the two halves, two steps from the start.
  rules.push({ from: Room.Study, event: Way.Up, to: Room.Attic, effect: Out.Creak });
  if (!fsmBuild(rules, Room.Hall, false).ok) {
    return 4;
  }
  // From the roof only the attic is reached, and it leads nowhere but back, so
  // the other two states are out of reach.
  const top = fsmBuild(rules, Room.Roof, false);
  if (top.ok || top.error !== FsmBuildError.UnreachableState) {
    return 5;
  }
  console.log("UnreachableState");
  return 0;
};
