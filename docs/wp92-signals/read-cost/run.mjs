// What the generation check costs a read.
//   node docs/wp92-signals/read-cost/run.mjs [--rounds N] [--passes N] [--compiler <nish>]
// Builds `read.ts` once at the `speed` profile and times each mode over N passes
// of 1,000 reads (default 1,000,000), the order turning round by round. `field`
// runs twice a round for the A-vs-A band.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { medianOf } from '../../../bench/par-reading.mjs'
import { arg, root, run } from '../text-memory/run.mjs'

/** `read.ts`'s modes. Each reads the same values, so each prints the same sum. */
export const MODES = [
  { name: 'the field', mode: '0' },
  { name: 'the check, then the field', mode: '1' },
  { name: '`get()`, nothing recording', mode: '2' },
]

const main = () => {
  const rounds = Number(arg('--rounds', '7'))
  const passes = Number(arg('--passes', '1000000'))
  const nish = path.resolve(arg('--compiler', path.join(root, 'build/seed/bin/nish')))
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp92-read-'))
  try {
    const exe = path.join(dir, 'read')
    run(nish, [path.join(root, 'docs/wp92-signals/read-cost/read.ts'), '-o', `${dir}/ll/`, '--link', exe])
    const sides = [...MODES, { name: 'the field again', mode: '0' }].map((m) => ({ ...m, ns: [] }))
    for (let i = 0; i < rounds; i++) {
      const k = i % sides.length
      for (const s of [...sides.slice(k), ...sides.slice(0, k)]) {
        const t = process.hrtime.bigint()
        run(exe, [s.mode, String(passes)])
        s.ns.push(Number(process.hrtime.bigint() - t) / (passes * 1000))
      }
    }
    console.log(`${os.cpus()[0].model}, ${run(nish, ['--version']).stdout.trim()}, ${rounds} rounds, ${passes * 1000} reads`)
    console.log('| read | median ns | spread ns |')
    console.log('| --- | --- | --- |')
    for (const s of sides) {
      console.log(`| ${s.name} | ${medianOf(s.ns).toFixed(3)} | ${Math.min(...s.ns).toFixed(3)}-${Math.max(...s.ns).toFixed(3)} |`)
    }
    const [a, b] = [medianOf(sides[0].ns), medianOf(sides[3].ns)]
    console.log(`A-vs-A band: ${((Math.abs(a - b) / Math.min(a, b)) * 100).toFixed(1)}%`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
