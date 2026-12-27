// WP108's region server: two regions for each file, freed at different times.
// `units` holds what a file's text decides, and is replaced when the text is.
// `links` holds what its names mean, and is replaced when an import is too.
//
//   build/nish bench/wp108-language-server/server-region.ts --allow-panics --link build/wp108/region
//   build/wp108/region <files> <edits> <every>
import { Region, enterWith, free, region, regionWith } from "nish:region"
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

const empty = (r: Request): Unit => new Unit(r.file)

const fill = (unit: Unit, r: Request): i32 => {
  unit.text = received(r.text.data, r.text.length)
  parse(unit)
  return 0
}

const record = (unit: Unit, imports: Imports): i32 => {
  imports.record(unit)
  return 0
}

const bindUnit = (unit: Unit, units: Region<Unit>[]): i32 => {
  bind(unit, (from, name) => (from < units.length ? enterWith(units[from], name, exported) : -1))
  return 0
}

/** Runs in the new links region, inside the unit's: what it makes goes in the one, and it reads the other. */
const fillLinks = (links: Links, unit: Unit): i32 => {
  resolve(links, unit)
  return 0
}

const linkUnit = (unit: Unit, links: Region<Links>): i32 => enterWith(links, unit, fillLinks)

const link = (units: Region<Unit>[], file: i32): Region<Links> => {
  enterWith(units[file], units, bindUnit)
  const links = region(() => new Links())
  enterWith(units[file], links, linkUnit)
  return links
}

const load = (units: Region<Unit>[], imports: Imports, r: Request): void => {
  const unit = regionWith(r, empty)
  enterWith(unit, r, fill)
  enterWith(unit, imports, record)
  if (r.file === units.length) {
    units.push(unit)
  } else {
    free(units[r.file])
    units[r.file] = unit
  }
}

const unitErrors = (unit: Unit, r: Request): i32 => {
  listProblems(unit.errors, r)
  return 0
}

const linkErrors = (links: Links, r: Request): i32 => {
  listProblems(links.problems, r)
  return 0
}

export const main = (): i32 => {
  const files: i32 = process.argv.length > 1 ? toI32(Number(process.argv[1])) : 200
  const edits: i32 = process.argv.length > 2 ? toI32(Number(process.argv[2])) : 1000
  const every: i32 = process.argv.length > 3 ? toI32(Number(process.argv[3])) : 100
  const units: Region<Unit>[] = []
  const links: Region<Links>[] = []
  const imports = new Imports(files)
  const stats = new Stats()
  const routes: Route[] = []
  const on = (method: string, run: Handler): void => {
    routes.push(new Route(method, run))
  }
  on("open", (r) => load(units, imports, r))
  on("check", (r) => {
    for (let file: i32 = 0; file < units.length; file++) {
      const made = link(units, file)
      links.push(made)
    }
  })
  on("change", (r) => {
    load(units, imports, r)
    for (let file: i32 = 0; file < units.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        free(links[file])
        links[file] = link(units, file)
        stats.relinked = stats.relinked + 1
      }
    }
  })
  on("change", (r) => {
    stats.served = stats.served + 1
  })
  on("definition", (r) => {
    if (enterWith(links[r.file], r, definition) === 1) {
      enterWith(units[r.file], r, showLine)
    }
  })
  on("errors", (r) => {
    enterWith(units[r.file], r, unitErrors)
    enterWith(links[r.file], r, linkErrors)
  })
  on("references", (r) => {
    if (enterWith(links[r.file], r, definition) === 0) {
      return
    }
    for (let file: i32 = 0; file < units.length; file++) {
      if (file === r.file || imports.has(file, r.file)) {
        r.searching = file
        enterWith(links[file], r, listUses)
      }
    }
  })
  drive(routes, stats, files, edits, every)
  return 0
}
