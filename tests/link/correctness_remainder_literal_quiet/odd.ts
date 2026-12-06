// `7` is a literal dividend, never negative (`-7` is a unary minus on one), so
// `% 2 === 1` is its odd test and NL2859 says nothing.
export const sevenIsOdd = (): boolean => 7 % 2 === 1;
