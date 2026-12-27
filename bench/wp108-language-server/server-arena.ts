// WP108's baseline: the language server with nothing given back. Every version
// of every file stays in the process's arena, so memory grows with the edits.
//
//   build/nish bench/wp108-language-server/server-arena.ts --allow-panics --link build/wp108/arena
//   build/wp108/arena <files> <edits> <every>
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

const load = (units: Unit[], imports: Imports, r: Request): void => {
  const unit = new Unit(r.file)
  unit.text = received(r.text.data, r.text.length)
  parse(unit)
  imports.record(unit)
  if (r.file === units.length) {
    units.push(unit)
  } else {
    units[r.file] = unit
  }
}

const link = (units: Unit[], links: Links[], file: i32): void => {
  bind(units[file], (from, name) => (from < units.length ? exported(units[from], name) : -1))
  links[file] = new Links()
  resolve(links[file], units[file])
}

export const main = (): i32 => {
  const files: i32 = process.argv.length > 1 ? toI32(Number(process.argv[1])) : 200
  const edits: i32 = process.argv.length > 2 ? toI32(Number(process.argv[2])) : 1000
  const every: i32 = process.argv.length > 3 ? toI32(Number(process.argv[3])) : 100
  const units: Unit[] = []
  const links: Links[] = []
  const imports = new Imports(files)
  const stats = new Stats()
  const routes: Route[] = []
  const on = (method: string, run: Handler): void => {
    routes.push(new Route(method, run))
  }
  // Each handler captures what it uses. One `Server` object for all of them
  // does not build: refused/capture-module/main.ts.
  on("open", (r) => load(units, imports, r))
  on("check", (r) => {
    for (let file: i32 = 0; file < units.length; file++) {
      links.push(new Links())
      link(units, links, file)
    }
  })
  on("change", (r) => {
    load(units, imports, r)
    for (let file: i32 = 0; file < units.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        link(units, links, file)
        stats.relinked = stats.relinked + 1
      }
    }
  })
  on("change", (r) => {
    stats.served = stats.served + 1
  })
  on("definition", (r) => {
    if (definition(links[r.file], r) === 1) {
      showLine(units[r.file], r)
    }
  })
  on("errors", (r) => {
    listProblems(units[r.file].errors, r)
    listProblems(links[r.file].problems, r)
  })
  on("references", (r) => {
    if (definition(links[r.file], r) === 0) {
      return
    }
    for (let file: i32 = 0; file < units.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        r.searching = file
        listUses(links[file], r)
      }
    }
  })
  drive(routes, stats, files, edits, every)
  return 0
}
