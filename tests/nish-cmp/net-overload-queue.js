// `HandlerLimits.lifoAfterMs` and `shedAfterMs`, and `HttpRequest.queuedAt` behind them.
const changelog = "HttpHandler answers the newest request first and sheds under overload"

export const declared = [
  ...["tests/link/net_handler_lifo/main.ts", "tests/link/net_handler_shed/main.ts"].map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a program new in this change: it sets `lifoAfterMs` and `shedAfterMs` on `HandlerLimits`, which the reference's nish/net/handler does not have, so only the candidate compiles it",
  })),
  ...["main.h", "main.ll"].map((file) => ({
    program: "tests/link/net_serve_slow_handlers/main.ts",
    file,
    changelog,
    why: "HandlerLimits gains lifoAfterMs and shedAfterMs, HttpRequest gains queuedAt and HttpHandler keeps the limits, the shed answer and its count and two HandlerQueue rings where it had one array, so the three structs grow, a fourth is new and the module that lays them out moves",
  })),
]
