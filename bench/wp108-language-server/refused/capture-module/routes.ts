export type Handler = (n: i32) => i32

export class Route {
  run: Handler
  constructor(run: Handler) {
    this.run = run
  }
}

export const dispatch = (route: Route): i32 => route.run(2)
