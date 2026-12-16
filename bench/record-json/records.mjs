// The records bench/record-json.ts writes, built the same way in JS, so its
// `check` output can be held to `JSON.stringify` byte for byte. A change to
// the bench's data changes this file with it.

const TEXT = "the quick brown fox jumps over the lazy dog while seven wizards box quietly"
const ESCAPED = '"\\\n\t\u0001/\r\b\f\u001f'
const ID_BASE = 4503599627370496

/**
 * The twenty records of round `round`, as bench/record-json.ts builds them.
 * @param {number} round the round whose ids to use
 * @returns {{ id: number, name: string, note: string, active: boolean }[]} the records
 */
export const records = (round) => {
  const out = []
  for (let i = 0; i < 20; i++) {
    const len = 10 + ((i * 53) % 60)
    const mid = Math.trunc(len / 2)
    const id = ID_BASE + i * 1000003 + round
    out.push({
      id: i % 5 === 3 ? -id : id,
      name: `user_${(i * 7919) % 100000}${ESCAPED[i % 10]}_${i}`,
      note: TEXT.substring(0, mid) + ESCAPED[(i * 3 + 1) % 10] + TEXT.substring(mid, len),
      active: i % 3 !== 0,
    })
  }
  return out
}

/**
 * The bytes the bench's `check` mode must print.
 * @returns {string} `JSON.stringify` of round 0
 */
export const expectedJson = () => JSON.stringify(records(0))
