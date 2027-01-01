import { builder } from "nish:string"

export const interfaceBytes = (name: string, fields: readonly string[]): i32 => {
  const out = builder()
  out.append(`export interface ${name} {\n`)
  for (const field of fields) {
    out.append(`  ${field}: string;\n`)
  }
  out.append("}\n")
  return out.length
}
