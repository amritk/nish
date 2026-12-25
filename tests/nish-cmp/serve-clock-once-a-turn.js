// `serve` reads each clock once a turn (WP49 S6).
export const declared = ["handler.ll", "serve.ll", "tls.ll"].map((file) => ({
  program: "tests/link/net_serve_slow_handlers/main.ts",
  file,
  changelog: "async entries within the explicit ones' noise band",
  why: "a new probe (a slow handler costs no other connection its keep-alive, its partial head, its body or its linger); the reference ships the older std/, whose serve and TLS modules differ from this tree's",
}));
