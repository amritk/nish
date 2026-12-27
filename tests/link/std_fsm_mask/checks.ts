// `Machine.validEventsMask` names each event `can` allows by the bit of its
// ordinal, up to bit 63 of a 64-member enum. One word cannot name a 65th event,
// so a machine with more than 64 answers 0 for every state, and `can` still
// answers. The enums are generated.
import { FsmRule, fsmBuild } from "nish/fsm";

enum State { A, B }

enum Full {
  F0, F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20,
  F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34, F35, F36, F37, F38, F39,
  F40, F41, F42, F43, F44, F45, F46, F47, F48, F49, F50, F51, F52, F53, F54, F55, F56, F57, F58,
  F59, F60, F61, F62, F63,
}

enum Over {
  V0, V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20,
  V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39,
  V40, V41, V42, V43, V44, V45, V46, V47, V48, V49, V50, V51, V52, V53, V54, V55, V56, V57, V58,
  V59, V60, V61, V62, V63, V64,
}

enum Out { None }

export const fsmMaskChecks = (): i32 => {
  const full: FsmRule<State, Full, Out>[] = [
    { from: State.A, event: Full.F0, to: State.B, effect: Out.None },
    { from: State.A, event: Full.F63, to: State.A, effect: Out.None },
    { from: State.B, event: Full.F33, to: State.A, effect: Out.None },
  ];
  const word = fsmBuild(full, State.A, false);
  if (!word.ok) {
    return 1;
  }
  console.log(`${word.value.validEventsMask(State.A)} ${word.value.validEventsMask(State.B)}`);

  const over: FsmRule<State, Over, Out>[] = [
    { from: State.A, event: Over.V0, to: State.B, effect: Out.None },
    { from: State.B, event: Over.V64, to: State.A, effect: Out.None },
  ];
  const none = fsmBuild(over, State.A, false);
  if (!none.ok) {
    return 2;
  }
  if (!none.value.can(State.A, Over.V0) || !none.value.can(State.B, Over.V64)) {
    return 3;
  }
  console.log(`${none.value.validEventsMask(State.A)} ${none.value.validEventsMask(State.B)}`);
  return 0;
};
