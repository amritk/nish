// expect: exit 3 use of undefined type named 'struct.Server'
// A handler that captures an object of a class the calling module does not import. Accepted, then clang refuses the IR.
import { Route, dispatch } from "./routes"

class Server {
  served: i32 = 40
}

export const main = (): i32 => {
  const server = new Server()
  return dispatch(new Route((n) => server.served + n)) - 42
}
