// The shape a user writes first, and WP56's baseline: every file is one string
// grown with `s = s + t` in `main`'s own loop, with no structure
// (docs/wp56-flat-memory-generators.md, section 1). `run.sh` builds and
// measures it.
//
// It has no `single` mode: growing a 10 MB file this way copies the file so far
// once per field, which adds up to far more memory than a machine has.
import { loadJob, tsType } from "./model"

export const main = (): i32 => {
  const job = loadJob()
  if (job === null) {
    return 1
  }
  if (job.single) {
    console.error("naive has no single mode")
    return 1
  }
  let index = ""
  for (const schema of job.schemas) {
    let out = `/** ${schema.description} */\nexport interface ${schema.name} {\n`
    for (const field of schema.fields) {
      out = out + `  /** ${field.description} */\n  ${field.name}: ${tsType(field)};\n`
    }
    out = out + "}\n"
    writeFileSync(`${job.outDir}/${schema.name}.ts`, out).expect("the file cannot be written")
    index = index + `export * from "./${schema.name}";\n`
  }
  if (job.schemas.length > 0) {
    writeFileSync(`${job.outDir}/index.ts`, index).expect("the file cannot be written")
  }
  console.log(`${job.schemas.length} schemas from ${job.spec.length} bytes`)
  return 0
}
