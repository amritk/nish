// The best shape Nish has without a builder: one function per file that answers
// a number, with a local `parts` and one `join`, so the file's memory goes back
// when the function returns (docs/wp56-flat-memory-generators.md, section 2,
// item 1). `run.sh` builds and measures it.
//
// `single` writes every schema into one file in the same shape, so one
// function's memory is the whole output's.
import { Job, loadJob, Schema, tsType } from "./model"

const emitSchema = (outDir: string, schema: Schema): i32 => {
  const parts: string[] = []
  parts.push(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
  for (const field of schema.fields) {
    const type = tsType(field)
    parts.push(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
  }
  parts.push("}\n")
  writeFileSync(`${outDir}/${schema.name}.ts`, parts.join("")).expect("the file cannot be written")
  return 0
}

const emitIndex = (job: Job): i32 => {
  const lines = job.schemas.map((schema) => `export * from "./${schema.name}";\n`)
  writeFileSync(`${job.outDir}/index.ts`, lines.join("")).expect("the file cannot be written")
  return 0
}

const emitSingle = (job: Job): i32 => {
  const parts: string[] = []
  for (const schema of job.schemas) {
    parts.push(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
    for (const field of schema.fields) {
      const type = tsType(field)
      parts.push(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
    }
    parts.push("}\n")
  }
  writeFileSync(`${job.outDir}/types.ts`, parts.join("")).expect("the file cannot be written")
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
