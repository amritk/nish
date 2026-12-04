// A module that declares its own `Temporal`: the global is not bound here.
const Temporal: string = "own Temporal"

export const moduleLabel = (): string => `module ${Temporal}`
