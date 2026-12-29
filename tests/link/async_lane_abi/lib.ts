/** `ok` or `err` with the number the call answered. */
export const say = (r: Result<i32, i32>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`)
