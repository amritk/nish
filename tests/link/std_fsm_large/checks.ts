// `fsmBuild` refuses a table of more than 65,535 cells as `TooLarge`: 257 states
// by 256 events is refused, and 257 states by 255 events, which is 65,535 cells
// exactly, builds and steps from its last cell. The enums are generated.
import { FsmBuildError, FsmRule, fsmBuild } from "nish/fsm";

enum State {
  S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20,
  S21, S22, S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38, S39,
  S40, S41, S42, S43, S44, S45, S46, S47, S48, S49, S50, S51, S52, S53, S54, S55, S56, S57, S58,
  S59, S60, S61, S62, S63, S64, S65, S66, S67, S68, S69, S70, S71, S72, S73, S74, S75, S76, S77,
  S78, S79, S80, S81, S82, S83, S84, S85, S86, S87, S88, S89, S90, S91, S92, S93, S94, S95, S96,
  S97, S98, S99, S100, S101, S102, S103, S104, S105, S106, S107, S108, S109, S110, S111, S112, S113,
  S114, S115, S116, S117, S118, S119, S120, S121, S122, S123, S124, S125, S126, S127, S128, S129,
  S130, S131, S132, S133, S134, S135, S136, S137, S138, S139, S140, S141, S142, S143, S144, S145,
  S146, S147, S148, S149, S150, S151, S152, S153, S154, S155, S156, S157, S158, S159, S160, S161,
  S162, S163, S164, S165, S166, S167, S168, S169, S170, S171, S172, S173, S174, S175, S176, S177,
  S178, S179, S180, S181, S182, S183, S184, S185, S186, S187, S188, S189, S190, S191, S192, S193,
  S194, S195, S196, S197, S198, S199, S200, S201, S202, S203, S204, S205, S206, S207, S208, S209,
  S210, S211, S212, S213, S214, S215, S216, S217, S218, S219, S220, S221, S222, S223, S224, S225,
  S226, S227, S228, S229, S230, S231, S232, S233, S234, S235, S236, S237, S238, S239, S240, S241,
  S242, S243, S244, S245, S246, S247, S248, S249, S250, S251, S252, S253, S254, S255, S256,
}

enum Wide {
  W0, W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12, W13, W14, W15, W16, W17, W18, W19, W20,
  W21, W22, W23, W24, W25, W26, W27, W28, W29, W30, W31, W32, W33, W34, W35, W36, W37, W38, W39,
  W40, W41, W42, W43, W44, W45, W46, W47, W48, W49, W50, W51, W52, W53, W54, W55, W56, W57, W58,
  W59, W60, W61, W62, W63, W64, W65, W66, W67, W68, W69, W70, W71, W72, W73, W74, W75, W76, W77,
  W78, W79, W80, W81, W82, W83, W84, W85, W86, W87, W88, W89, W90, W91, W92, W93, W94, W95, W96,
  W97, W98, W99, W100, W101, W102, W103, W104, W105, W106, W107, W108, W109, W110, W111, W112, W113,
  W114, W115, W116, W117, W118, W119, W120, W121, W122, W123, W124, W125, W126, W127, W128, W129,
  W130, W131, W132, W133, W134, W135, W136, W137, W138, W139, W140, W141, W142, W143, W144, W145,
  W146, W147, W148, W149, W150, W151, W152, W153, W154, W155, W156, W157, W158, W159, W160, W161,
  W162, W163, W164, W165, W166, W167, W168, W169, W170, W171, W172, W173, W174, W175, W176, W177,
  W178, W179, W180, W181, W182, W183, W184, W185, W186, W187, W188, W189, W190, W191, W192, W193,
  W194, W195, W196, W197, W198, W199, W200, W201, W202, W203, W204, W205, W206, W207, W208, W209,
  W210, W211, W212, W213, W214, W215, W216, W217, W218, W219, W220, W221, W222, W223, W224, W225,
  W226, W227, W228, W229, W230, W231, W232, W233, W234, W235, W236, W237, W238, W239, W240, W241,
  W242, W243, W244, W245, W246, W247, W248, W249, W250, W251, W252, W253, W254, W255,
}

enum Fits {
  F0, F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19, F20,
  F21, F22, F23, F24, F25, F26, F27, F28, F29, F30, F31, F32, F33, F34, F35, F36, F37, F38, F39,
  F40, F41, F42, F43, F44, F45, F46, F47, F48, F49, F50, F51, F52, F53, F54, F55, F56, F57, F58,
  F59, F60, F61, F62, F63, F64, F65, F66, F67, F68, F69, F70, F71, F72, F73, F74, F75, F76, F77,
  F78, F79, F80, F81, F82, F83, F84, F85, F86, F87, F88, F89, F90, F91, F92, F93, F94, F95, F96,
  F97, F98, F99, F100, F101, F102, F103, F104, F105, F106, F107, F108, F109, F110, F111, F112, F113,
  F114, F115, F116, F117, F118, F119, F120, F121, F122, F123, F124, F125, F126, F127, F128, F129,
  F130, F131, F132, F133, F134, F135, F136, F137, F138, F139, F140, F141, F142, F143, F144, F145,
  F146, F147, F148, F149, F150, F151, F152, F153, F154, F155, F156, F157, F158, F159, F160, F161,
  F162, F163, F164, F165, F166, F167, F168, F169, F170, F171, F172, F173, F174, F175, F176, F177,
  F178, F179, F180, F181, F182, F183, F184, F185, F186, F187, F188, F189, F190, F191, F192, F193,
  F194, F195, F196, F197, F198, F199, F200, F201, F202, F203, F204, F205, F206, F207, F208, F209,
  F210, F211, F212, F213, F214, F215, F216, F217, F218, F219, F220, F221, F222, F223, F224, F225,
  F226, F227, F228, F229, F230, F231, F232, F233, F234, F235, F236, F237, F238, F239, F240, F241,
  F242, F243, F244, F245, F246, F247, F248, F249, F250, F251, F252, F253, F254,
}

enum Out { None, Last }

export const fsmLargeChecks = (): i32 => {
  const wide: FsmRule<State, Wide, Out>[] = [
    { from: State.S0, event: Wide.W0, to: State.S1, effect: Out.None },
  ];
  const refused = fsmBuild(wide, State.S0, true);
  if (refused.ok || refused.error !== FsmBuildError.TooLarge) {
    return 1;
  }
  // 256 by 256 is 65,536 cells, one past the cap.
  const onePast: FsmRule<Wide, Wide, Out>[] = [
    { from: Wide.W0, event: Wide.W0, to: Wide.W1, effect: Out.None },
  ];
  const justOver = fsmBuild(onePast, Wide.W0, true);
  if (justOver.ok || justOver.error !== FsmBuildError.TooLarge) {
    return 5;
  }
  const fits: FsmRule<State, Fits, Out>[] = [
    { from: State.S0, event: Fits.F0, to: State.S256, effect: Out.None },
    { from: State.S256, event: Fits.F254, to: State.S255, effect: Out.Last },
  ];
  const built = fsmBuild(fits, State.S0, true);
  if (!built.ok) {
    return 2;
  }
  const last = built.value.step(State.S256, Fits.F254);
  if (!last.ok || built.value.next(last.value) !== State.S255) {
    return 3;
  }
  if (built.value.effect(last.value) !== Out.Last) {
    return 4;
  }
  console.log("TooLarge");
  return 0;
};
