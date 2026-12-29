declare const limit: i32;

export const level = (): i32 => limit;

export class Rule {
  run: ((by: i32) => i32) | null = null;
}

export const use = (rule: Rule, by: i32): i32 => {
  const run = rule.run;
  return run === null ? by : run(by);
};
