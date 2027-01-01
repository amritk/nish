// WP103 S4: a join of `Result`s reads each answer's discriminant in whichever
// form the call answers in. A `Result` of two `i32`s comes back in registers:
// as its arms from a function of this module, as one packed word from an
// exported one, which a C host may call here (`args` asks for the header). In
// both, a failed first stretch cancels the waiting call, and so does a resume.
import { awaitAll, sleep } from "nish:async"
import { say } from "./lib"

const ownWait = async (ms: i32): Promise<Result<i32, i32>> => {
  const slept = await sleep(ms)
  return slept ? Ok(ms) : Err(-1)
};

const ownPlain = async (good: boolean): Promise<Result<i32, i32>> => {
  return good ? Ok(2) : Err(-2)
};

const ownFails = async (ms: i32): Promise<Result<i32, i32>> => {
  await sleep(ms)
  return Err(-3)
};

export const hostWait = async (ms: i32): Promise<Result<i32, i32>> => {
  const slept = await sleep(ms)
  return slept ? Ok(ms) : Err(-4)
};

export const hostPlain = async (good: boolean): Promise<Result<i32, i32>> => {
  return good ? Ok(5) : Err(-5)
};

export const hostFails = async (ms: i32): Promise<Result<i32, i32>> => {
  await sleep(ms)
  return Err(-6)
};

export const main = async (): Promise<i32> => {
  const [a, b] = await awaitAll(ownWait(60000), ownPlain(false))
  console.log(`arms, at the call: ${say(a)}, ${say(b)}`)
  const [c, d] = await awaitAll(ownWait(60000), ownFails(1))
  console.log(`arms, at a resume: ${say(c)}, ${say(d)}`)
  const [e, f] = await awaitAll(ownWait(2), ownPlain(true))
  console.log(`arms, none failed: ${say(e)}, ${say(f)}`)
  const [g, h] = await awaitAll(hostWait(60000), hostPlain(false))
  console.log(`word, at the call: ${say(g)}, ${say(h)}`)
  const [i, j] = await awaitAll(hostWait(60000), hostFails(1))
  console.log(`word, at a resume: ${say(i)}, ${say(j)}`)
  const [k, l] = await awaitAll(hostWait(2), hostPlain(true))
  console.log(`word, none failed: ${say(k)}, ${say(l)}`)
  return 0
};
