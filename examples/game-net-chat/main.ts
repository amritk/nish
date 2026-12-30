// The server of the networked browser game beside it (`game.ts`): it serves
// the built page's files and relays every WebSocket message to the other
// players. It keeps no game state: a message is a player's cursor or a chat
// line, and whoever is connected sees it.
//
//     node examples/game-net-chat/build.mjs --out /tmp/chat
//     /tmp/chat/server 8080 /tmp/chat/page          # then open http://127.0.0.1:8080/
//
// `GET /ws` upgrades to a WebSocket; every other `GET` is a file under the
// page directory. A message must be binary and 5 to 45 bytes long, the
// protocol's head and its longest message: a text message closes the socket
// with 1003, a shorter one with 1008, and a longer one with 1009 before it is
// buffered. A player whose connection cannot take a relayed message right
// now is closed with 1008 rather than queued for, and the page connects
// again. With port 0 the system picks one; the first line printed names it.
// SIGINT or SIGTERM stops the server.
//
// What it does not do, and a server on a real network must: it relays the
// sender's id (bytes 1 to 4) as the client wrote it, so a client can post
// under any id, and it reads no `Origin` header, so any page open in a
// browser on this machine can connect to `/ws`. It listens on 127.0.0.1 only.
// smoke: skip a server: it waits for connections (node tests/run.js game-net-chat runs it)
import { netClose, netLocalPort, tcpListen } from "nish:net"
import { readSignal, signalFd } from "nish:process"
import { HttpServer, HttpServerLimits, HttpServerRequest, openHttpServer } from "nish/net/http-server"
import { H1_AGAIN, Http1Config } from "nish/net/http1-server"
import { Router, RouterLimits, routerChecked } from "nish/net/router"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"
import { WS_CLOSE_NORMAL, WS_CLOSE_POLICY, WS_CLOSE_UNSUPPORTED, WS_OP_BINARY } from "nish/net/websocket"

/** The routes, in the order they are added. */
const ROUTE_WS: i32 = 0
const ROUTE_FILES: i32 = 1

/** The shortest and the longest message the protocol has (`game.ts`). */
const MSG_MIN: i32 = 5
const MSG_MAX: i32 = 45
/** How many players are connected at once, each one and the eight others it draws; one more is answered 503. */
const PLAYER_MAX: i32 = 9
/** The server's watched-descriptor id for the signal pipe. */
const SIGNALS: i32 = 0
const TURN_MS: i32 = 1000

/** `text` as a decimal from 0 to 65535, or -1. */
const portOf = (text: string): i32 => {
  if (text.length === 0 || text.length > 5) {
    return -1
  }
  let value: i32 = 0
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    const c: i32 = toI32(text.charCodeAt(k))
    // Five digits at most, so `value` never passes 9999 before the last one:
    // the second test never holds, and bounds the step below.
    if (c < 48 || c > 57 || value < 0 || value > 9999) {
      return -1
    }
    value = value * 10 + (c - 48)
  }
  return value < 65536 ? value : -1
}

/** Takes `r` out of `players`, if it is there. */
const forget = (players: HttpServerRequest[], r: HttpServerRequest): void => {
  for (let i: i32 = 0; i < toI32(players.length); i++) {
    if (players[i] === r) {
      const last: i32 = toI32(players.length) - 1
      if (last >= 0 && last < toI32(players.length)) {
        players[i] = players[last]
      }
      if (players.length > 0) {
        players.pop()
      }
      return
    }
  }
}

/** Sends `from`'s message to every other player; one that has no room for it is closed. */
const relay = (server: HttpServer, players: HttpServerRequest[], from: HttpServerRequest): void => {
  let i: i32 = 0
  while (i < toI32(players.length)) {
    const to: HttpServerRequest = players[i]
    if (to !== from) {
      const sent: i32 = server.sendFrame(
        to,
        true,
        WS_OP_BINARY,
        from.messageData,
        from.messageStart,
        from.messageLength
      )
      if (sent === H1_AGAIN) {
        // Dropping the player moves the last one into this place: look at it next.
        forget(players, to)
        server.closeWebSocket(to, WS_CLOSE_POLICY)
        continue
      }
    }
    i++
  }
}

/** A WebSocket came out of the server again: it closed, or it holds a message. */
const serve = (server: HttpServer, players: HttpServerRequest[], r: HttpServerRequest): void => {
  if (r.closed) {
    forget(players, r)
    server.closeWebSocket(r, WS_CLOSE_NORMAL)
    return
  }
  if (!r.message) {
    return
  }
  // The connection itself closes a message past `MSG_MAX` (`maxMessage` in `main`).
  if (r.opcode !== WS_OP_BINARY || r.messageLength < MSG_MIN) {
    forget(players, r)
    server.closeWebSocket(r, r.opcode !== WS_OP_BINARY ? WS_CLOSE_UNSUPPORTED : WS_CLOSE_POLICY)
    return
  }
  relay(server, players, r)
  server.received(r)
}

/** A new request: a player joining, or a file of the page. */
const answer = (
  server: HttpServer,
  files: StaticFiles,
  players: HttpServerRequest[],
  r: HttpServerRequest
): void => {
  if (r.route === ROUTE_WS) {
    if (toI32(players.length) >= PLAYER_MAX) {
      server.empty(r, 503)
    } else if (server.acceptWebSocket(r, "") === 0) {
      players.push(r)
    } else {
      server.empty(r, 400)
    }
    return
  }
  if (r.route === ROUTE_FILES) {
    // The route `/*` has its one parameter, so neither is an `Err`.
    const start: Result<i32, string> = r.tryParamStart(0)
    const end: Result<i32, string> = r.tryParamEnd(0)
    if (start.isOk() && end.isOk() && files.serve(server, r, start.value, end.value) !== STATIC_NOT_FOUND) {
      return
    }
  }
  server.refuse(r)
}

export const main = (): i32 => {
  const args: string[] = process.argv
  const port: i32 = args.length === 3 ? portOf(args[1]) : -1
  const page: string = args.length === 3 ? args[2] : ""
  if (args.length !== 3 || port < 0) {
    console.error("usage: server <port> <page directory>")
    console.error(
      "  serves the page and relays its players' messages until SIGINT or SIGTERM; port 0 picks one"
    )
    return 2
  }
  const routed: Result<Router, string> = routerChecked(new RouterLimits())
  if (routed.isErr()) {
    console.error(`game-net-chat: ${routed.error}`)
    return 1
  }
  const router: Router = routed.value
  router.add("GET", "/ws")
  router.add("GET", "/*")
  const opened: Result<HttpServer, string> = openHttpServer(new HttpServerLimits(), router)
  if (opened.isErr()) {
    console.error(`game-net-chat: ${opened.error}`)
    return 1
  }
  const server: HttpServer = opened.value
  const files = new StaticFiles(page, new StaticLimits())
  const listener: i32 = tcpListen("127.0.0.1", port, 16)
  if (listener < 0) {
    console.error(`game-net-chat: cannot listen on port ${port}: ${listener}`)
    return 1
  }
  // Without the signal pipe SIGINT and SIGTERM would kill the process mid-answer.
  const signals: i32 = signalFd()
  if (signals < 0) {
    console.error("game-net-chat: cannot take SIGINT and SIGTERM")
    netClose(listener)
    return 1
  }
  const config = new Http1Config()
  config.maxMessage = MSG_MAX
  if (!server.listenHttp1(listener, config, PLAYER_MAX * 2) || !server.watch(signals, SIGNALS)) {
    console.error(`game-net-chat: ${server.whyRefused()}`)
    netClose(signals)
    netClose(listener)
    return 1
  }
  console.log(`game-net-chat: http://127.0.0.1:${netLocalPort(listener)}/`)

  const players: HttpServerRequest[] = []
  let running = true
  while (running) {
    server.wait(TURN_MS)
    while (server.ready()) {
      const r: HttpServerRequest | null = server.take()
      if (r === null) {
        break
      }
      if (r.socket) {
        serve(server, players, r)
      } else {
        answer(server, files, players, r)
      }
    }
    if (server.fired(SIGNALS)) {
      readSignal(signals)
      running = false
    }
  }
  netClose(signals)
  netClose(listener)
  return 0
}
