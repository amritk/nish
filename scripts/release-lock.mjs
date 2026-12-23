#!/usr/bin/env node
// The Release PR's lock (docs/wp12-release.md, "Release procedure").
//
// release-pr.yml rewrites `release/next` on every merge to `main`, which used
// to restart the Release PR's CI each time: on a busy day no run finished
// before the next merge cancelled it. So its CI now waits for a person. The
// push raises release-lock.yml's `pull_request` run, which GitHub holds until
// a maintainer clicks "Approve and run"; the approved run puts the
// `release: locked` label on the pull request and starts its CI, and while the
// label is on, release-pr.yml leaves the branch alone. `main` stays open, and
// the release tags the locked commit rather than the merge
// (`releaseCommit`), so what merged meanwhile waits for the next release.
//
//   node scripts/release-lock.mjs state   # release-pr.yml: `locked=true|false`
//   node scripts/release-lock.mjs undo    # release-pr.yml, right after it pushed
//   node scripts/release-lock.mjs sweep   # release-pr.yml, once the PR is up to date
//   node scripts/release-lock.mjs event   # release-lock.yml: lock or unlock
//   node scripts/release-lock.mjs commit  # release-pr.yml: the commit to tag
//
// The label is read again just before the push and once after it. A lock that
// lands in between is for a commit the push replaced, so whichever side sees
// the head has moved takes the label off, and the new head waits for approval.
//
// Every API error throws and fails the job: an unknown lock is never read as
// "not locked", which would rewrite the commit being tested.

import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { RELEASE_BRANCH } from "./ci-verdict.mjs"

/** The label that locks the Release PR. */
export const LOCK_LABEL = "release: locked"

/** The workflow whose held run is the approve button. */
const LOCK_WORKFLOW = ".github/workflows/release-lock.yml"

/** The login every GITHUB_TOKEN write is made under. */
const BOT = "github-actions[bot]"

/**
 * @callback Api
 * @param {string} method the HTTP method
 * @param {string} route the path after the API's base URL
 * @param {object} [body] the JSON body
 * @returns {Promise<any>} the parsed response, or null for a 404 to a DELETE
 */

/**
 * The open Release PR, or null when there is none.
 *
 * @param {Api} api
 * @param {string} repo `owner/name`
 * @returns {Promise<{number: number, head: string, locked: boolean} | null>}
 */
export const findReleasePr = async (api, repo) => {
  const head = encodeURIComponent(`${repo.split("/")[0]}:${RELEASE_BRANCH}`)
  const listed = await api("GET", `/repos/${repo}/pulls?state=open&base=main&head=${head}`)
  const pull = listed[0]
  return pull === undefined ? null : readPull(pull)
}

const readPull = (pull) => ({
  number: pull.number,
  head: pull.head.sha,
  open: pull.state === "open",
  locked: pull.labels.some((label) => label.name === LOCK_LABEL),
})

/**
 * What a release-lock.yml run is for.
 *
 * - A run the bot raised is held, so its running means someone approved it.
 *   One a workflow restarted (`triggeringActor` is the bot) was approved by
 *   nobody.
 * - A person's push to a locked pull request, a corrected release note say,
 *   keeps the lock and tests the new head. To an unlocked one it locks
 *   nothing: only an approval or the label does.
 *
 * @param {object} event
 * @param {string} event.action the `pull_request` event's action
 * @param {string} event.sender who raised it
 * @param {string} event.triggeringActor who started this attempt of the run
 * @param {string} event.label the label added or removed, or ""
 * @param {boolean} event.locked whether the label is on the pull request now;
 *   one added and taken off again before this ran is not a lock
 * @returns {"lock" | "unlock" | "ignore"}
 */
export const decide = ({ action, sender, triggeringActor, label, locked }) => {
  if (action === "labeled" || action === "unlabeled") {
    if (label !== LOCK_LABEL || sender === BOT) {
      return "ignore"
    }
    if (action === "labeled") {
      return locked ? "lock" : "ignore"
    }
    return "unlock"
  }
  if (sender === BOT) {
    return triggeringActor === "" || triggeringActor === BOT ? "ignore" : "lock"
  }
  return locked ? "lock" : "ignore"
}

const addLabel = (api, repo, number) =>
  api("POST", `/repos/${repo}/issues/${number}/labels`, { labels: [LOCK_LABEL] })

const removeLabel = (api, repo, number) =>
  api("DELETE", `/repos/${repo}/issues/${number}/labels/${encodeURIComponent(LOCK_LABEL)}`)

const comment = (api, repo, number, body) => api("POST", `/repos/${repo}/issues/${number}/comments`, { body })

/**
 * The `main` commits a Release PR head's notes were written from and its branch
 * starts at, which are one commit unless someone changed the branch's base.
 *
 * @param {Api} api
 * @param {string} repo `owner/name`
 * @param {string} head the commit to read
 * @returns {Promise<{notes: string, base: string}>} the notes' (abbreviated) and the branch's
 */
const basesOf = async (api, repo, head) => {
  const json = async (file) => {
    const { content } = await api("GET", `/repos/${repo}/contents/${file}?ref=${head}`)
    return JSON.parse(Buffer.from(content, "base64").toString("utf8"))
  }
  const { version } = await json("package.json")
  const { range } = await json(`changelog/${version}.json`)
  const { merge_base_commit: base } = await api("GET", `/repos/${repo}/compare/main...${head}`)
  return { notes: range.to, base: base.sha }
}

/**
 * Locks the Release PR at `head` and starts its checks.
 *
 * @param {Api} api
 * @param {object} input
 * @param {string} input.repo `owner/name`
 * @param {number} input.number the pull request
 * @param {string} input.head the head the run was raised for
 * @param {string} input.actor who approved or labelled
 * @returns {Promise<string>} what happened, for the log
 */
export const lock = async (api, { repo, number, head, actor }) => {
  const read = async () => readPull(await api("GET", `/repos/${repo}/pulls/${number}`))
  const before = await read()
  const short = head.slice(0, 9)
  if (!before.open || before.head !== head) {
    throw new Error(
      `this run is for ${short}, but the Release PR is ${before.open ? `at ${before.head.slice(0, 9)}` : "closed"}: approve the run on its current head`
    )
  }
  // "Update branch" merges main in or rebases onto it. Its commits would ship
  // in a release whose notes, written before them, do not name them, and the
  // next release's range would start after them. Refused here, the head has no
  // `ci-gate`, so it cannot merge.
  const { notes, base } = await basesOf(api, repo, head)
  if (!/^[0-9a-f]{7,40}$/.test(notes) || !base.startsWith(notes)) {
    throw new Error(
      `${short} starts at main's ${base.slice(0, 9)}, but its release notes were written at ${notes}, so it carries changes they do not name: remove the ${LOCK_LABEL} label if it is on, and run release-pr.yml to rebuild the branch`
    )
  }
  if (!before.locked) {
    await addLabel(api, repo, number)
  }
  if ((await read()).head !== head) {
    if (!before.locked) {
      await removeLabel(api, repo, number)
    }
    throw new Error(
      `the Release PR moved off ${short} while it was being locked: approve the run on its new head`
    )
  }
  // Dispatched rather than left to `pull_request`: a dispatched run selects
  // every lane, and it is the one kind scripts/ci-verdict.mjs lets the
  // release stand on. interop.yml is not required, but its live peers answer
  // for the release here, before the tag. All three are tried before a refusal fails the job, and
  // re-running the job starts them again.
  const refused = []
  for (const workflow of ["ci.yml", "pr-title.yml", "interop.yml"]) {
    try {
      await api("POST", `/repos/${repo}/actions/workflows/${workflow}/dispatches`, { ref: RELEASE_BRANCH })
    } catch (err) {
      refused.push(`${workflow} (${err.message})`)
    }
  }
  if (refused.length > 0) {
    throw new Error(`locked ${short}, but could not start ${refused.join(", ")}: re-run this job`)
  }
  if (!before.locked) {
    await comment(
      api,
      repo,
      number,
      `Locked at ${head} by \`${actor}\`, and its checks are running. Merges to \`main\` now wait for the next release. To rebuild this one from \`main\`, remove the \`${LOCK_LABEL}\` label.`
    )
  }
  return `locked #${number} at ${short} and started its checks`
}

/**
 * Which of the Release PR's waiting runs go after the train pushed `head`: all
 * but the lock run at that commit, which is the approve button. GitHub refuses
 * the merge while any run at the head waits, the CI and title runs only repeat
 * what the lock dispatches, and a run of a replaced head can lock nothing.
 *
 * @param {string} head
 * @returns {(run: Record<string, any>) => boolean}
 */
export const allButTheButton = (head) => (run) => run.path !== LOCK_WORKFLOW || run.head_sha !== head

/**
 * Which go after `head` was locked: every one at that commit. A newer commit's
 * are not this lock's to touch, since one of them is its approve button.
 *
 * @param {string} head
 * @returns {(run: Record<string, any>) => boolean}
 */
export const allAt = (head) => (run) => run.head_sha === head

/**
 * Deletes the Release PR's runs that wait for approval and that `unwanted`
 * picks.
 *
 * @param {Api} api
 * @param {string} repo `owner/name`
 * @param {(run: Record<string, any>) => boolean} unwanted
 * @param {Set<number>} failed the runs that could not be deleted, added to
 * @returns {Promise<number>} how many were deleted
 */
export const sweep = async (api, repo, unwanted, failed) => {
  const branch = encodeURIComponent(RELEASE_BRANCH)
  const listed = await api(
    "GET",
    `/repos/${repo}/actions/runs?event=pull_request&status=action_required&branch=${branch}&per_page=100`
  )
  let deleted = 0
  for (const run of listed.workflow_runs) {
    if (!unwanted(run) || run.head_repository?.full_name !== repo || failed.has(run.id)) {
      continue
    }
    try {
      await api("DELETE", `/repos/${repo}/actions/runs/${run.id}`)
      deleted += 1
    } catch (err) {
      failed.add(run.id)
      console.log(
        `::warning title=Release PR run not deleted::Run ${run.id} waits for approval and could not be deleted (${err.message}); if it is at the Release PR's head, the merge waits until it is approved or deleted: ${run.html_url}`
      )
    }
  }
  return deleted
}

/** A run appears a few seconds after its event, so one sweep is not enough. */
const sweepFor = async (api, repo, unwanted, rounds) => {
  const failed = new Set()
  let deleted = 0
  for (let i = 0; i < rounds; i++) {
    await new Promise((resolve) => setTimeout(resolve, Number(process.env.SWEEP_INTERVAL_MS || 5000)))
    try {
      deleted += await sweep(api, repo, unwanted, failed)
    } catch (err) {
      console.log(`::warning title=Waiting runs not listed::${err.message}`)
    }
  }
  console.log(`::notice::deleted ${deleted} run(s) of the Release PR that waited for approval`)
}

/**
 * Takes the label off after a push that raced a lock: the label was for the
 * commit the push replaced, and nobody has approved the new one. It runs
 * straight after the push, before the new commit's button can be clicked.
 *
 * @param {Api} api
 * @param {string} repo `owner/name`
 * @returns {Promise<boolean>} whether a label was taken off
 */
export const undoRacedLock = async (api, repo) => {
  const pull = await findReleasePr(api, repo)
  if (pull === null || !pull.locked) {
    return false
  }
  await removeLabel(api, repo, pull.number)
  await comment(
    api,
    repo,
    pull.number,
    "Unlocked: a merge to `main` rewrote this branch while it was being locked. Approve the waiting run again to lock the new commit."
  )
  return true
}

/**
 * The commit a merged Release PR tested, which is the one the release tags.
 * The merge commit is not: `main` stays open while the Release PR is locked,
 * so the merge can carry changes that run never tested and the notes do not
 * name.
 *
 * @param {Api} api
 * @param {string} repo `owner/name`
 * @param {string} merge the commit on `main` that added `changelog/<version>.json`
 * @returns {Promise<{number: number, head: string}>}
 */
export const releaseCommit = async (api, repo, merge) => {
  const head = encodeURIComponent(`${repo.split("/")[0]}:${RELEASE_BRANCH}`)
  const listed = await api(
    "GET",
    `/repos/${repo}/pulls?state=closed&base=main&head=${head}&sort=updated&direction=desc&per_page=30`
  )
  const pull = listed.find((p) => p.merged_at !== null && p.merge_commit_sha === merge)
  if (pull === undefined) {
    throw new Error(
      `no merged pull request from ${RELEASE_BRANCH} made ${merge}, so there is no tested commit to tag`
    )
  }
  return { number: pull.number, head: pull.head.sha }
}

const need = (name) => {
  const value = process.env[name] ?? ""
  if (value === "") {
    throw new Error(`${name} is not set`)
  }
  return value
}

/** @type {Api} */
const github = async (method, route, body) => {
  const res = await fetch(`${process.env.GITHUB_API_URL || "https://api.github.com"}${route}`, {
    method,
    headers: { authorization: `Bearer ${need("GH_TOKEN")}`, accept: "application/vnd.github+json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  })
  if (method === "DELETE" && res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw new Error(`${method} ${route}: ${res.status}`)
  }
  const text = await res.text()
  return text === "" ? null : JSON.parse(text)
}

const output = (lines) => fs.appendFileSync(need("GITHUB_OUTPUT"), `${lines.join("\n")}\n`)

const commands = {
  state: async (repo) => {
    const pull = await findReleasePr(github, repo)
    const locked = pull?.locked === true
    output([`locked=${locked}`])
    if (locked) {
      console.log(
        `::notice::release PR #${pull.number} is locked at ${pull.head}, so it is left alone; this merge waits for the next release`
      )
    }
  },
  undo: async (repo) => {
    if (await undoRacedLock(github, repo)) {
      console.log("::warning title=Release PR unlocked::It was locked while this job replaced its commit.")
    }
  },
  sweep: async (repo) => {
    // The pushed commit, not the pull request's head: the API can still answer
    // the old head for a moment, and the new one's button would go with it.
    await sweepFor(github, repo, allButTheButton(need("PUSHED_SHA")), 12)
  },
  event: async (repo) => {
    const number = Number(need("PR_NUMBER"))
    const pull = readPull(await github("GET", `/repos/${repo}/pulls/${number}`))
    const actor = need("TRIGGERING_ACTOR")
    const what = decide({
      action: need("EVENT_ACTION"),
      sender: need("EVENT_SENDER"),
      triggeringActor: actor,
      label: process.env.LABEL_NAME ?? "",
      locked: pull.locked,
    })
    if (what === "unlock") {
      await github("POST", `/repos/${repo}/actions/workflows/release-pr.yml/dispatches`, { ref: "main" })
      console.log("::notice::unlocked; release-pr.yml is rebuilding the Release PR from main")
    } else if (what === "lock") {
      const head = need("HEAD_SHA")
      console.log(`::notice::${await lock(github, { repo, number, head, actor })}`)
      await sweepFor(github, repo, allAt(head), 6)
    } else {
      console.log(`::notice::nothing to lock; to lock the Release PR by hand, add the "${LOCK_LABEL}" label`)
    }
  },
  commit: async (repo) => {
    const notes = `changelog/${need("VERSION")}.json`
    const merge = execFileSync("git", ["log", "-1", "--diff-filter=A", "--format=%H", "--", notes], {
      encoding: "utf8",
    }).trim()
    const { number, head } = await releaseCommit(github, repo, merge)
    output([`number=${number}`, `sha=${head}`])
    console.log(`release PR #${number} was tested at ${head} and merged as ${merge}`)
  },
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const command = commands[process.argv[2] ?? ""]
  if (command === undefined) {
    console.error(`usage: release-lock.mjs ${Object.keys(commands).join("|")}`)
    process.exit(2)
  }
  command(need("GITHUB_REPOSITORY")).catch((err) => {
    console.error(`::error title=Release lock::${err.message}`)
    process.exitCode = 1
  })
}
