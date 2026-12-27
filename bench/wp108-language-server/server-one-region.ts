// WP108's first region server, one region for each file: what its text decides
// and what its names mean live and die together. A file is linked again
// whenever a file it imports changes, and nothing frees the links that
// replaces until the file's own text changes, so a file that is imported from
// but seldom edited grows. `server-region.ts` is the fix.
//
//   build/nish bench/wp108-language-server/server-one-region.ts --allow-panics --link build/wp108/one-region
//   build/wp108/one-region <files> <edits> <every>
import { Region, enterWith, free, regionWith } from "nish:region"
import { Links, Unit, bind, exported, parse, received, resolve } from "./lang"
import {
  Handler,
  Imports,
  Request,
  Route,
  Stats,
  definition,
  drive,
  listProblems,
  listUses,
  showLine,
} from "./session"

class File {
  unit: Unit
  links: Links = new Links()
  constructor(file: i32) {
    this.unit = new Unit(file)
  }
}

const empty = (r: Request): File => new File(r.file)

const fill = (file: File, r: Request): i32 => {
  file.unit.text = received(r.text.data, r.text.length)
  parse(file.unit)
  return 0
}

const record = (file: File, imports: Imports): i32 => {
  imports.record(file.unit)
  return 0
}

const find = (file: File, name: string): i64 => exported(file.unit, name)

const link = (file: File, all: Region<File>[]): i32 => {
  bind(file.unit, (from, name) => (from < all.length ? enterWith(all[from], name, find) : -1))
  file.links = new Links()
  resolve(file.links, file.unit)
  return 0
}

const load = (all: Region<File>[], imports: Imports, r: Request): void => {
  const file = regionWith(r, empty)
  enterWith(file, r, fill)
  enterWith(file, imports, record)
  if (r.file === all.length) {
    all.push(file)
  } else {
    free(all[r.file])
    all[r.file] = file
  }
}

export const main = (): i32 => {
  const files: i32 = process.argv.length > 1 ? toI32(Number(process.argv[1])) : 200
  const edits: i32 = process.argv.length > 2 ? toI32(Number(process.argv[2])) : 1000
  const every: i32 = process.argv.length > 3 ? toI32(Number(process.argv[3])) : 100
  const all: Region<File>[] = []
  const imports = new Imports(files)
  const stats = new Stats()
  const routes: Route[] = []
  const on = (method: string, run: Handler): void => {
    routes.push(new Route(method, run))
  }
  on("open", (r) => load(all, imports, r))
  on("check", (r) => {
    for (const file of all) {
      enterWith(file, all, link)
    }
  })
  on("change", (r) => {
    load(all, imports, r)
    for (let file: i32 = 0; file < all.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        enterWith(all[file], all, link)
        stats.relinked = stats.relinked + 1
      }
    }
  })
  on("change", (r) => {
    stats.served = stats.served + 1
  })
  on("definition", (r) => {
    if (enterWith(all[r.file], r, (file, q) => definition(file.links, q)) === 1) {
      enterWith(all[r.file], r, (file, q) => showLine(file.unit, q))
    }
  })
  on("errors", (r) => {
    enterWith(all[r.file], r, (file, q): i32 => {
      listProblems(file.unit.errors, q)
      listProblems(file.links.problems, q)
      return 0
    })
  })
  on("references", (r) => {
    if (enterWith(all[r.file], r, (file, q) => definition(file.links, q)) === 0) {
      return
    }
    for (let file: i32 = 0; file < all.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        r.searching = file
        enterWith(all[file], r, (f, q) => listUses(f.links, q))
      }
    }
  })
  drive(routes, stats, files, edits, every)
  return 0
}
