export enum IoCode { Missing = "ENOENT" }
export const missing = (): Failure<IoCode> => Failure.internal(IoCode.Missing, "no file")
