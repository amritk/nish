// The screen a page shows a viewer whose browser cannot run its game, for lack
// of WebGPU: the steps that turn it on, where this browser can run it, or the
// list of browsers that do, where it cannot. page-gfx-advice.mjs words the same
// in a sentence. A page imports this file once `gfxSupport`, or a start, has
// refused, so a page that runs never requests it. Plain ECMAScript importing
// only that small sibling, so a page that draws through nish/page/game need not
// ship page-gfx.mjs for it.

import { gfxBrowserOf } from "./page-gfx-advice.mjs";

// The first version that runs WebGPU without a setting, by browser and system,
// from https://github.com/gpuweb/gpuweb/wiki/Implementation-Status (read
// 2026-12-28). `on` is the systems the row covers, as `systemOf` names them.
const BROWSERS = [
  { browser: "Chrome or Edge", version: "113", system: "Windows 10 or later (Intel or AMD), macOS, ChromeOS", on: ["windows", "mac", "chromeos"] },
  { browser: "Chrome or Edge", version: "121", system: "Android 12 or later, on most phones", on: ["android"] },
  { browser: "Chrome or Edge", version: "144", system: "Linux with Intel graphics, 12th generation or later", on: ["linux"] },
  { browser: "Chrome or Edge", version: "147", system: "Linux with NVIDIA graphics, on Wayland", on: ["linux"] },
  { browser: "Firefox", version: "141", system: "Windows 10 or later", on: ["windows"] },
  { browser: "Firefox", version: "147", system: "macOS on Apple silicon", on: ["mac"] },
  { browser: "Safari", version: "26", system: "macOS 26 or later", on: ["mac"] },
  { browser: "Safari", version: "26", system: "iOS, iPadOS or visionOS 26 or later", on: ["ios"] },
];

/** The major version after `name` in `ua` ("Chrome/143.0" is 143), or 0 when it is not there. */
const versionOf = (ua, name) => Number(new RegExp(`${name}/(\\d+)`).exec(ua)?.[1] ?? 0);

/**
 * The system `ua` names. Safari on an iPad sends a Mac's user agent, and no
 * Mac has a touch screen, so a Mac with `touchPoints` is an iPad. Windows 7 and
 * 8 (NT 6) are "other": the last browsers made for them are from before WebGPU.
 */
const systemOf = (ua, touchPoints) => {
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) {
    return "ios";
  }
  if (/Android/.test(ua)) {
    return "android";
  }
  if (/Windows/.test(ua)) {
    return /Windows NT [1-6]\./.test(ua) ? "other" : "windows";
  }
  if (/Macintosh/.test(ua)) {
    return "mac";
  }
  return /CrOS/.test(ua) ? "chromeos" : /Linux/.test(ua) ? "linux" : "other";
};

/** One step: what to do, and the address or setting to copy for it, or "". */
const step = (text, copy = "") => ({ text, copy });

/** The name a Chromium browser goes by, and the scheme of its own pages, "" where this file knows none. */
const chromiumOf = (ua) => {
  if (/Edg(A)?\//.test(ua)) {
    return { name: "Edge", scheme: "edge" };
  }
  if (/SamsungBrowser\//.test(ua)) {
    return { name: "Samsung Internet", scheme: "" };
  }
  // Brave, Vivaldi and others send Chrome's own user agent and serve chrome://.
  return /OPR\//.test(ua) ? { name: "Opera", scheme: "opera" } : { name: "Chrome", scheme: "chrome" };
};

/** What turns WebGPU on in a Chromium browser: an update, its settings and its flags. */
const chromiumSteps = (reason, ua, system) => {
  const { name, scheme } = chromiumOf(ua);
  const phone = system === "android";
  const steps = [];
  if (versionOf(ua, "Chrom(?:e|ium)") < (phone ? 121 : 113)) {
    steps.push(step(`Update ${name} to the latest version.`));
  }
  // Android has no such switch. Off, it takes WebGPU away on every desktop.
  if (!phone && scheme !== "") {
    steps.push(
      step(
        `Open this address in a new tab and turn on "Use graphics acceleration when available".`,
        `${scheme}://settings/system`,
      ),
    );
  }
  if (scheme !== "") {
    steps.push(
      step(
        `${steps.length > 0 ? "If that is not enough, open" : "Open"} this address and set "Unsafe WebGPU Support" to Enabled.`,
        `${scheme}://flags/#enable-unsafe-webgpu`,
      ),
    );
  }
  // Samsung Internet, asked for the desktop site, sends Linux's user agent.
  if (system === "linux" && scheme !== "") {
    steps.push(step(`Set "Vulkan" to Enabled too.`, `${scheme}://flags/#enable-vulkan`));
  }
  if (reason !== "no-webgpu" && !phone) {
    steps.push(step("Update your graphics driver."));
  }
  steps.push(step(`Close ${name} completely, open it again and come back to this page.`));
  if (scheme === "") {
    steps.push(step("If that is not enough, open this page in Chrome."));
  }
  return { where: `in ${name}`, steps };
};

/** The same in Firefox, whose settings differ by whether it hides WebGPU or finds no GPU. */
const firefoxSteps = (reason, ua, system) => {
  const steps = [];
  if (system !== "linux" && versionOf(ua, "Firefox") < (system === "mac" ? 147 : 141)) {
    steps.push(step("Update Firefox to the latest version."));
  }
  const config = "Open this address in a new tab and accept the warning.";
  if (reason === "no-webgpu") {
    steps.push(step(config, "about:config"));
    steps.push(step("Search for this setting and set it to true.", "dom.webgpu.enabled"));
  } else {
    steps.push(
      step(
        `Open this address and, under Performance, clear "Use recommended performance settings" and turn on "Use hardware acceleration when available".`,
        "about:preferences#general",
      ),
    );
    steps.push(step("Update your graphics driver."));
    steps.push(step(`If that is not enough: ${config[0].toLowerCase()}${config.slice(1)}`, "about:config"));
    steps.push(step("Search for this setting and set it to true.", "gfx.webgpu.ignore-blocklist"));
  }
  steps.push(step("Close Firefox completely, open it again and come back to this page."));
  return { where: "in Firefox", steps };
};

/** The same in Safari and the other iOS browsers, which get WebGPU with the system. */
const appleSteps = (ua, system) => {
  // Safari names its version. Other iOS browsers name only the system's, which
  // Apple froze at 18, so the step says "if" rather than read it.
  const old = versionOf(ua, "Version") < 26;
  // WebKit turns WebGPU off in Lockdown Mode (disableInLockdownMode).
  const lockdown = step("If Lockdown Mode is on, turn it off for this website: it turns WebGPU off.");
  if (system === "ios") {
    const steps = old
      ? [
          step(
            "If this iPhone or iPad runs a version older than 26, update it in Settings, General, Software Update.",
          ),
          step(
            "If it cannot update, open Settings, Apps, Safari, Advanced, Feature Flags, turn on WebGPU and use Safari.",
          ),
        ]
      : [];
    // Every browser on iOS is WebKit, so another one would not help.
    steps.push(lockdown, step("Come back to this page and reload it."));
    return { where: "on this iPhone or iPad", steps };
  }
  return {
    where: "in Safari",
    steps: [
      step("If this Mac runs a macOS older than 26, update it in System Settings, General, Software Update."),
      step(
        `If it cannot update, open Safari's Settings, Advanced, and turn on "Show features for web developers". Then open the Develop menu, Feature Flags, and turn on WebGPU.`,
      ),
      lockdown,
      step("Close Safari completely, open it again and come back to this page."),
    ],
  };
};

/**
 * What the screen says for `reason` (a `GfxSupport`'s) in the browser
 * `userAgent` names. `kind` is "enable" where this browser has versions or a
 * setting that run WebGPU on this system, with the `steps` that get there;
 * "insecure" where the page's address is what keeps WebGPU away; and
 * "unsupported" where nothing the viewer does to this browser would help.
 * `browsers` is every browser that runs WebGPU without a setting, the viewer's
 * own system first and marked `here`.
 *
 * It is advice, as `gfxUnsupportedAdvice` is: a user agent does not name the
 * GPU, an Intel Mac or an ARM Windows, so steps that depend on one say "if".
 *
 * @param reason - why the game cannot run
 * @param userAgent - the page's `navigator.userAgent`
 * @param touchPoints - the page's `navigator.maxTouchPoints`, which tells an iPad from a Mac
 * @returns the screen's words
 */
export const gfxHelpOf = (reason, userAgent, touchPoints = 0) => {
  const ua = typeof userAgent === "string" ? userAgent : "";
  const system = systemOf(ua, touchPoints);
  const browsers = BROWSERS.map(({ browser, version, system: runs, on }) => ({
    browser,
    version,
    system: runs,
    here: on.includes(system),
  })).sort((a, b) => Number(b.here) - Number(a.here));
  if (reason === "insecure") {
    return {
      kind: "insecure",
      title: "Open this page over https",
      lead: "This page uses WebGPU to draw, and browsers give WebGPU only to a page served over https or from localhost.",
      steps: [step("Change http:// to https:// at the start of this page's address.")],
      browsers,
    };
  }
  // Every browser on an iPhone or iPad is WebKit, an app's own window with no
  // Safari/ in its user agent included.
  const family = system === "ios" ? "apple" : gfxBrowserOf(ua);
  // Firefox for Android's release has no about:config to turn WebGPU on in.
  if (family === "other" || family === "firefox-android" || system === "other") {
    return {
      kind: "unsupported",
      title: "This browser does not support WebGPU",
      lead: "This page uses WebGPU to draw. Open it in one of these browsers instead.",
      steps: [],
      browsers,
    };
  }
  const { where, steps } =
    family === "chromium"
      ? chromiumSteps(reason, ua, system)
      : family === "apple"
        ? appleSteps(ua, system)
        : firefoxSteps(reason, ua, system);
  return {
    kind: "enable",
    title: `Turn on WebGPU ${where}`,
    lead:
      reason === "no-webgpu"
        ? "This page uses WebGPU to draw. This browser can run it, but it is off or needs an update."
        : "This page uses WebGPU to draw. This browser has it, but could not open your graphics card with it.",
    steps,
    browsers,
  };
};

/** A new `tag` in `document`, of class `gfx-help-<name>` when named, holding `text`. */
const element = (document, tag, name = "", text = "") => {
  const made = document.createElement(tag);
  if (name !== "") {
    made.className = `gfx-help-${name}`;
  }
  made.textContent = text;
  return made;
};

/** `text` to copy: no page may link to a chrome:// or about: address, so the viewer pastes it. */
const copyable = (document, text) => {
  const line = element(document, "span", "copy");
  line.append(element(document, "code", "", text));
  const clipboard = globalThis.navigator?.clipboard;
  if (clipboard !== undefined) {
    const button = element(document, "button", "", "Copy");
    button.type = "button";
    button.setAttribute("aria-label", `Copy ${text}`);
    button.addEventListener("click", () => {
      clipboard.writeText(text).then(
        () => {
          button.textContent = "Copied";
        },
        // Refused: the text is beside the button, to select by hand.
        () => {
          button.textContent = "Select the text to copy it";
        },
      );
    });
    line.append(button);
  }
  return line;
};

/** The table of `browsers`, those for the viewer's own system marked. */
const browserTable = (document, browsers) => {
  const table = element(document, "table", "browsers");
  const head = element(document, "tr");
  for (const title of ["Browser", "Version", "System"]) {
    const cell = element(document, "th", "", title);
    cell.scope = "col";
    head.append(cell);
  }
  const top = element(document, "thead");
  top.append(head);
  const rows = element(document, "tbody");
  for (const { browser, version, system, here } of browsers) {
    const row = element(document, "tr", here ? "here" : "");
    const where = element(document, "td", "", system);
    if (here) {
      where.append(" ", element(document, "span", "mark", "Your system"));
    }
    row.append(element(document, "td", "", browser), element(document, "td", "", `${version} or later`), where);
    rows.append(row);
  }
  table.append(top, rows);
  return table;
};

/**
 * Fills `target` with the screen for `support`, the refusal `gfxSupport`
 * answered or `startGfx` threw: a heading, the numbered steps, a button that
 * reloads the page, and the browsers that run WebGPU, open where this browser
 * cannot and folded under the steps where it can. What `target` held is
 * replaced. The elements carry `gfx-help-*` classes and no style, so the
 * page's own applies.
 *
 * @param target - the element to fill
 * @param support - the refusal, read for its `reason`
 * @returns the words shown
 */
export const showGfxHelp = (target, support) => {
  const { document, navigator } = globalThis;
  const screen = gfxHelpOf(support.reason, navigator.userAgent, navigator.maxTouchPoints);
  const parts = [
    element(document, "h2", "title", screen.title),
    element(document, "p", "lead", screen.lead),
  ];
  if (screen.steps.length > 0) {
    const list = element(document, "ol", "steps");
    for (const { text, copy } of screen.steps) {
      const item = element(document, "li", "", text);
      if (copy !== "") {
        item.append(" ", copyable(document, copy));
      }
      list.append(item);
    }
    parts.push(list);
  }
  if (screen.kind === "enable") {
    const again = element(document, "button", "again", "Reload and check again");
    again.type = "button";
    again.addEventListener("click", () => globalThis.location.reload());
    const more = element(document, "details", "more");
    more.append(
      element(document, "summary", "", "Browsers that run WebGPU"),
      browserTable(document, screen.browsers),
    );
    parts.push(again, more);
  } else if (screen.kind === "unsupported") {
    parts.push(browserTable(document, screen.browsers));
  }
  target.dataset.kind = screen.kind;
  target.replaceChildren(...parts);
  return screen;
};
