// What a string computed keeps in memory, by where its text lives.
//   node docs/wp92-signals/text-memory/run.mjs [--rounds N] [--updates N] [--compiler <nish>]
// Builds each option at the `speed` profile and runs it once a round at 1,000
// updates and once at N (default 20,000,000), the order turning round by round.
// `kept` is built twice for the A-vs-A band: how far apart its two medians are.
// Prints each option's median, spread and peak resident set.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const OPTIONS = [
  { name: 'kept', flags: [] },
  { name: 'arena', flags: [] },
  { name: 'writer', flags: [] },
  { name: 'region', flags: ['--allow-panics'] },
]

const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.resolve(here, '../../..')

export const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 600000 })
  if (r.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} exited ${r.status}: ${r.stdout}${r.stderr}`)
  }
  return r
}

export const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 === 1 ? s[m] : (s[m - 1] + s[m]) / 2
}

export const arg = (name, fallback) => {
  const i = process.argv.indexOf(name)
  return i > 0 ? process.argv[i + 1] : fallback
}

const main = () => {
  const rounds = Number(arg('--rounds', '7'))
  const updates = Number(arg('--updates', '20000000'))
  const nish = path.resolve(arg('--compiler', path.join(root, 'build/seed/bin/nish')))
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp92-text-'))
  try {
    const peak = path.join(dir, 'peak')
    run('clang', ['-O2', path.join(root, 'bench/union-result/peak.c'), '-o', peak])
    const sides = [...OPTIONS, { name: 'kept again', from: 'kept', flags: [] }].map((o) => {
      const exe = path.join(dir, o.name.replace(' ', '-'))
      run(nish, [path.join(here, `${o.from ?? o.name}.ts`), ...o.flags, '--link', exe])
      return { name: o.name, exe, ms: [], small: [], large: [] }
    })
    const once = (exe, n) => {
      const t = process.hrtime.bigint()
      const r = run(peak, [exe, String(n)])
      const ms = Number(process.hrtime.bigint() - t) / 1e6
      return { ms, kib: Number(/peak (\d+)/.exec(r.stderr)[1]) }
    }
    for (let i = 0; i < rounds; i++) {
      const turned = [...sides.slice(i % sides.length), ...sides.slice(0, i % sides.length)]
      for (const s of turned) {
        s.small.push(once(s.exe, 1000).kib)
        const big = once(s.exe, updates)
        s.large.push(big.kib)
        s.ms.push(big.ms)
      }
    }
    console.log(`${os.cpus()[0].model}, ${run(nish, ['--version']).stdout.trim()}, ${rounds} rounds, ${updates} updates`)
    console.log('| option | peak at 1,000 | peak at N | median ms at N | spread ms |')
    console.log('| --- | --- | --- | --- | --- |')
    for (const s of sides) {
      console.log(
        `| ${s.name} | ${median(s.small)} KiB | ${median(s.large)} KiB | ${median(s.ms).toFixed(0)} | ${Math.min(...s.ms).toFixed(0)}-${Math.max(...s.ms).toFixed(0)} |`
      )
    }
    const [a, b] = [median(sides[0].ms), median(sides[sides.length - 1].ms)]
    console.log(`A-vs-A band: ${((Math.abs(a - b) / Math.min(a, b)) * 100).toFixed(1)}%`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main()
}
