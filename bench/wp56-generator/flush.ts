// The generator with files written as they are built: each file whose size
// follows the input is opened once, and its builder is written and cleared
// whenever it passes `FLUSH`, so the bytes the program holds do not grow with
// the bytes it writes (docs/wp56-flat-memory-generators.md, section 4). A
// schema's own file is small, so it is written whole, as `builder.ts` does.
// `run.sh` builds and measures it, and G2 holds it to 1 MB over its run on no
// files.
//
// `single` writes every schema into one file in the same shape, so one
// function's memory is the whole output's.
import { fileCreate } from "nish:fs"
import { builder } from "nish:string"
import { Job, loadJob, Schema, tsType } from "./model"

/** How much of a file is held before it is written. */
const FLUSH: i32 = 65536

const emitSchema = (outDir: string, schema: Schema): i32 => {
  const out = builder()
  out.append(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
  for (const field of schema.fields) {
    const type = tsType(field)
    out.append(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
  }
  out.append("}\n")
  writeFileSync(`${outDir}/${schema.name}.ts`, out).expect("the file cannot be written")
  return 0
}

const emitIndex = (job: Job): Result<i32, i32> => {
  using file = fileCreate(`${job.outDir}/index.ts`).orReturn()
  const out = builder()
  for (const schema of job.schemas) {
    out.append(`export * from "./${schema.name}";\n`)
    if (out.length >= FLUSH) {
      file.write(out).orReturn()
      out.clear()
    }
  }
  file.write(out).orReturn()
  return Ok(0)
}

const emitSingle = (job: Job): Result<i32, i32> => {
  using file = fileCreate(`${job.outDir}/types.ts`).orReturn()
  const out = builder()
  for (const schema of job.schemas) {
    out.append(`/** ${schema.description} */\nexport interface ${schema.name} {\n`)
    for (const field of schema.fields) {
      const type = tsType(field)
      out.append(`  /** ${field.description} */\n  ${field.name}: ${type};\n`)
    }
    out.append("}\n")
    if (out.length >= FLUSH) {
      file.write(out).orReturn()
      out.clear()
    }
  }
  file.write(out).orReturn()
  return Ok(0)
}

export const main = (): i32 => {
  const job = loadJob()
  if (job === null) {
    return 1
  }
  if (job.single) {
    emitSingle(job).expect("the file cannot be written")
  } else if (job.schemas.length > 0) {
    for (const schema of job.schemas) {
      emitSchema(job.outDir, schema)
    }
    emitIndex(job).expect("the file cannot be written")
  }
  console.log(`${job.schemas.length} schemas from ${job.spec.length} bytes`)
  return 0
}
