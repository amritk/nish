// WP93 S3: `holder.ts`'s `Holder` keeps a nullable function-typed field in a class no exported signature reaches, built with `--emit-header`: the header lists the field as the `int32_t` tag, and `tsKeyword` parenthesises the function type in its comment, `/* h: ((f64) => f64) | null */`, so it does not read as a function returning `f64 | null`.
import { run } from "./holder"

export const main = (): void => {
  console.log(`${run()}`)
}
