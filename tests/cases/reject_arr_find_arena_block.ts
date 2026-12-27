// An element `find` answers lives in the array's buffer, so keeping one past
// the `using arena()` block that built the array is refused where it is kept.
interface Job {
  id: i32
  cost: i32
}

const throughLocal = (n: i32): i32 => {
  let last: Job = { id: -1, cost: 0 }
  {
    using scratch = arena()
    const jobs: Job[] = [
      { id: n, cost: 1 },
      { id: n + 1, cost: 2 },
    ]
    const hit = jobs.find((job) => job.id > 3)
    last = hit ?? last
  }
  return last.id
}

const straight = (n: i32): i32 => {
  let last: Job = { id: -1, cost: 0 }
  {
    using scratch = arena()
    const jobs: Job[] = [
      { id: n, cost: 1 },
      { id: n + 1, cost: 2 },
    ]
    last = jobs.find((job) => job.id > 3) ?? last
  }
  return last.id
}

export const main = (): i32 => throughLocal(5) + straight(5)
