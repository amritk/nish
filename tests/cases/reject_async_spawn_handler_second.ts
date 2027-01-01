// WP49 stage 5, part 8: a handler reached through a second level of function
// parameter has an unknown parameter, so storing it into a capture is refused
// (NL2609)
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

const relay = async (handle: (req: Request) => Promise<i32>, req: Request): Promise<i32> => {
  return await handle(req)
};

const serveTwo = async (handle: (req: Request) => Promise<i32>, n: i32): Promise<void> => {
  await sleep(1)
  const answer = await relay(handle, new Request(n))
  console.log(`${answer}`)
};

const start = async (board: Board): Promise<void> => {
  spawn(serveTwo(async (req: Request): Promise<i32> => {
    board.last = req
    return 0
  }, 1))
};
export const main = async (): Promise<i32> => {
  await start(new Board())
  return 0
};
