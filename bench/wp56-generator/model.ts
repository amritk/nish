// What every WP56 generator shares (docs/wp56-flat-memory-generators.md,
// section 8): the arguments, the parsed model, and the type of one field. The
// generators differ only in how they gather text into a file, so a difference
// between two of `run.sh`'s rows is a difference between two shapes.
import { JsonLimits } from "nish/json-tokenizer"
import { JsonDecoder, jsonDecode } from "nish/json-typed"

class PropertyJson {
  static readonly json = { rename: { ref: "$ref" }, optional: ["ref", "type"] }
  description: string = ""
  ref: string = ""
  type: string = ""
}

class SchemaJson {
  description: string = ""
  properties: Map<string, PropertyJson>

  constructor() {
    this.properties = new Map<string, PropertyJson>()
  }
}

class ComponentsJson {
  schemas: Map<string, SchemaJson>

  constructor() {
    this.schemas = new Map<string, SchemaJson>()
  }
}

class DocumentJson {
  components: ComponentsJson

  constructor() {
    this.components = new ComponentsJson()
  }
}

export class Field {
  name: string
  description: string
  /** A JSON Schema type name, or a `#/components/schemas/` reference. */
  type: string

  constructor(name: string, description: string, type: string) {
    this.name = name
    this.description = description
    this.type = type
  }
}

export class Schema {
  name: string
  description: string
  fields: Field[]

  constructor(name: string, description: string) {
    this.name = name
    this.description = description
    this.fields = []
  }
}

/** One generator run. The spec and the model stay live until `main` returns, on purpose. */
export class Job {
  /** The spec as read, which a real generator keeps to quote from. */
  spec: u8[]
  outDir: string
  /** The schemas to generate: the first `count` of the spec's, or none for the baseline of a run. */
  schemas: Schema[]
  /** Whether every schema goes into one file. */
  single: boolean

  constructor(spec: u8[], outDir: string, schemas: Schema[], single: boolean) {
    this.spec = spec
    this.outDir = outDir
    this.schemas = schemas
    this.single = single
  }
}

/** Every schema of the document in `spec`, in its order, or null once the reason is printed. */
const parseModel = (spec: u8[]): Schema[] | null => {
  const limits = new JsonLimits()
  limits.maxTotalBytes = 1 << 30
  const decoder = new JsonDecoder(spec, 0, toI32(spec.length), limits)
  decoder.ignoreUnknown = true
  // Every schema name and every property name is a map key.
  decoder.maxMapKeys = 1 << 24
  const document = new DocumentJson()
  if (jsonDecode(decoder, document) !== 0) {
    console.error(`the spec does not decode: error ${decoder.failed} at byte ${decoder.errorAt}`)
    return null
  }
  const schemas: Schema[] = []
  for (const name of document.components.schemas.keys()) {
    const from = document.components.schemas.get(name)
    if (from === undefined) {
      continue
    }
    const schema = new Schema(name, from.description)
    for (const key of from.properties.keys()) {
      const property = from.properties.get(key)
      if (property !== undefined) {
        const type = property.ref === "" ? property.type : property.ref
        schema.fields.push(new Field(key, property.description, type))
      }
    }
    schemas.push(schema)
  }
  return schemas
}

/** The job `<spec.json> <out-dir> <count> [single]` names, or null once the reason is printed. */
export const loadJob = (): Job | null => {
  const argc = process.argv.length
  const single = argc === 5 && process.argv[4] === "single"
  if (argc !== 4 && !single) {
    console.error("usage: <spec.json> <out-dir> <count> [single]")
    return null
  }
  const spec = readBytesSync(process.argv[1]).expect("the spec cannot be read")
  const model = parseModel(spec)
  if (model === null) {
    return null
  }
  const count = parseInt(process.argv[3])
  // `parseInt` answers 0 for text that is not a number.
  if (`${count}` !== process.argv[3] || count < 0 || count > model.length) {
    console.error(`count is 0 to ${model.length}`)
    return null
  }
  return new Job(spec, process.argv[2], model.slice(0, count), single)
}

const REF_PREFIX: string = "#/components/schemas/"

/** The TypeScript type of `field`. */
export const tsType = (field: Field): string => {
  if (field.type.startsWith(REF_PREFIX)) {
    return field.type.slice(REF_PREFIX.length)
  }
  if (field.type === "integer") {
    return "number"
  }
  return field.type === "array" ? "unknown[]" : field.type
}
