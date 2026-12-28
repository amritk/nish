// Registers sw.js, which keeps the built game so that it opens with no network.
// A browser offers workers only to a page served over HTTPS or from localhost;
// anywhere else, or when the registration fails, the game plays without one.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker
    .register("./sw.js")
    .catch((error) => console.warn(`game-starter: no offline copy: ${error}`))
}
