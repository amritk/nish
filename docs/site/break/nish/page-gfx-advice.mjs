// What nish/page/gfx tells a viewer whose browser cannot run a nish/gfx game.
// The page imports this file once WebGPU has answered nothing, so a page that
// runs never requests it. Plain ECMAScript with no imports.

/**
 * The browser family a page's no-WebGPU advice is worded for, from its user
 * agent: "firefox-linux", "firefox-android" and "firefox" because Firefox
 * turns WebGPU on by platform; "apple" for Safari and for every browser on an
 * iPhone or iPad, which are all WebKit and get WebGPU with the system;
 * "chromium" for Chrome, Edge and the browsers built on them; else "other".
 * The advice is all it decides: nothing here is refused by family, since a
 * browser's own answer to `requestAdapter` is the only test of support.
 *
 * @param userAgent - the page's `navigator.userAgent`
 * @returns the family
 */
export const gfxBrowserOf = (userAgent) => {
  const ua = typeof userAgent === "string" ? userAgent : "";
  if (/Firefox\//.test(ua)) {
    // Firefox for Android names Android and not Linux; checked first anyway.
    return /Android/.test(ua) ? "firefox-android" : /Linux/.test(ua) ? "firefox-linux" : "firefox";
  }
  if (/Chrome\/|Chromium\//.test(ua)) {
    return "chromium";
  }
  // Every iOS browser (CriOS, FxiOS, EdgiOS) names Safari/ and not Chrome/ or
  // Firefox/, so this one test catches them with Safari itself.
  return /Safari\//.test(ua) ? "apple" : "other";
};

/**
 * What a page tells its viewer when a nish/gfx game cannot run, for `reason`
 * (a `GfxSupport`'s: "insecure", "no-webgpu", "no-adapter" or "no-device") in the browser
 * `userAgent` names: what is missing, then what the viewer can do about it.
 * The reasons ask different things of the viewer: a page served over plain
 * http needs another address, since browsers keep `navigator.gpu` from an
 * insecure page whatever they support; a browser without
 * WebGPU needs another browser, a newer one or a setting; one with WebGPU and
 * no adapter has acceleration off or the GPU or its driver blocked; an
 * adapter that opens no device may be a passing state a reload clears.
 *
 * @param reason - why the game cannot run
 * @param userAgent - the page's `navigator.userAgent`
 * @returns one or two sentences, or "" for any other reason
 */
export const gfxUnsupportedAdvice = (reason, userAgent) => {
  const family = gfxBrowserOf(userAgent);
  // chrome://gpu's "Graphics Feature Status" names WebGPU's state and the
  // blocklist entry behind it; Edge serves the same page as edge://gpu.
  const why = family === "chromium" ? " The browser's chrome://gpu page (edge://gpu in Edge) says why." : "";
  if (reason === "insecure") {
    return "This page was not served over https or from localhost, and browsers give WebGPU only to a secure page, so it cannot run here. Open it at an https:// address or on localhost.";
  }
  if (reason === "no-webgpu") {
    const head = "This browser has no WebGPU, so this page cannot run here.";
    switch (family) {
      case "firefox-linux":
        return `${head} Firefox on Linux keeps WebGPU behind a setting: open about:config, set dom.webgpu.enabled to true, and reload this page.`;
      case "firefox-android":
        return `${head} Firefox for Android may not run WebGPU yet; Chrome on this device may.`;
      case "firefox":
        return `${head} Firefox turns WebGPU on by default only on some systems: update Firefox, or set dom.webgpu.enabled to true in about:config and reload this page.`;
      case "chromium":
        return `${head} Chrome and Edge turn WebGPU on by default only on some systems: update the browser, or turn on "Unsafe WebGPU Support" in chrome://flags (edge://flags in Edge) and restart it.`;
      case "apple":
        return `${head} Safari runs WebGPU from version 26: update to iOS, iPadOS or macOS 26 or later.`;
      default:
        return `${head} Try a recent Chrome, Edge or Firefox, or Safari 26 or later.`;
    }
  }
  if (reason === "no-adapter") {
    return `This browser has WebGPU, but no GPU adapter answered it, so this page cannot run here: hardware acceleration may be off, or the browser blocks this GPU or its driver.${why} Turn hardware acceleration on, update the graphics driver, or try another browser.`;
  }
  if (reason === "no-device") {
    return `This browser found a GPU adapter but could not open a device on it, so this page cannot run here. Reloading the page may help.${why} If it does not, update the graphics driver or try another browser.`;
  }
  return "";
};
