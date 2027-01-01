// `today.ts` with a string builder in place of `parts`: one function per file,
// whose loop appends to a builder that lives outside the arena, so each pass of
// the loop gives its memory back and the file's text is held once, plus the one
// copy `toString` makes for the write
// (docs/wp56-flat-memory-generators.md, section 4). `run.sh` builds and
// measures it.
//
// `single` writes every schema into one file in the same shape, so one
// function's memory is the whole output's.
import { builder } from "nish:string"
import { Job, loadJob, Schema, tsType } from "./model"

const emitSchema = (outDir: string, schema: Schema): i32 => {
  const out = builder()
  out.append(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
  for (const field of schema.fields) {
    const type = tsType(field)
    out.append(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
  }
  out.append("}\n")
  writeFileSync(`${outDir}/${schema.name}.ts`, out.toString()).expect("the file cannot be written")
  return 0
}

const emitIndex = (job: Job): i32 => {
  const out = builder()
  for (const schema of job.schemas) {
    out.append(`export * from "./${schema.name}";\n`)
  }
  writeFileSync(`${job.outDir}/index.ts`, out.toString()).expect("the file cannot be written")
  return 0
}

const emitSingle = (job: Job): i32 => {
  const out = builder()
  for (const schema of job.schemas) {
    out.append(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
    for (const field of schema.fields) {
      const type = tsType(field)
      out.append(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
    }
    out.append("}\n")
  }
  writeFileSync(`${job.outDir}/types.ts`, out.toString()).expect("the file cannot be written")
  return 0
}

export const main = (): i32 => {
  const job = loadJob()
  if (job === null) {
    return 1
  }
  if (job.single) {
    emitSingle(job)
  } else if (job.schemas.length > 0) {
    for (const schema of job.schemas) {
      emitSchema(job.outDir, schema)
    }
    emitIndex(job)
  }
  console.log(`${job.schemas.length} schemas from ${job.spec.length} bytes`)
  return 0
}
