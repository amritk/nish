// WP49 stage 5, part 8: a handler spawns a further task with the object it
// captured (NL2689)
import { sleep, spawn } from "nish:async"

class Request {
  n: i32
  constructor(n: i32) {
    this.n = n
  }
}

class Board {
  hits: i32 = 0
  last: Request
  items: i32[]
  constructor() {
    this.last = new Request(0)
    this.items = []
  }
}

const serveOne = async (handle: (req: Request) => Promise<i32>, n: i32): Promise<void> => {
  await sleep(1)
  const answer = await handle(new Request(n))
  console.log(`${answer}`)
};

const tick = async (board: Board): Promise<void> => {
  await sleep(1)
  board.hits = board.hits + 1
};

const start = async (board: Board): Promise<void> => {
  spawn(serveOne(async (req: Request): Promise<i32> => {
    spawn(tick(board))
    return req.n
  }, 1))
};
export const main = async (): Promise<i32> => {
  await start(new Board())
  return 0
};
