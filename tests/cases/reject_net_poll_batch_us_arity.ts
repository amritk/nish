// `pollWaitBatchUs` takes its minimum and its maxWaitUs every time;
// there are no optional arguments.
export const main = (): number => pollWaitBatchUs(pollCreate(), [0, 0], 0, 2);
