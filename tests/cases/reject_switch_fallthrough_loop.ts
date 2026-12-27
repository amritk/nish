// The refused body counts as if it broke, so `step` may still be `Loading`
// after the `switch` and on the next pass, and neither comparison with it is
// reported as one that can never hold.
enum Step {
  Start,
  Loading,
  Done,
}

const run = (limit: number): number => {
  let step: Step = Step.Start;
  let loads = 0;
  for (let i = 0; i < limit; i += 1) {
    if (step === Step.Loading) {
      loads += 1;
    }
    switch (step) {
      case Step.Start:
        step = Step.Loading;
      case Step.Loading:
        step = Step.Done;
        break;
      default:
        return loads;
    }
    if (step === Step.Loading) {
      loads += 10;
    }
  }
  return loads;
};

export const test = (): number => run(3);
