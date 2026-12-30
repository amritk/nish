/**
 * `nish/host/save-place` — where `nish/host/save` keeps a save: the rule a
 * save's name follows on every target, and the folder it lives in on Linux,
 * Android, macOS and Windows. Both are functions of their arguments and touch
 * no file, so each system's answer can be checked on any machine.
 *
 *     import { saveFolders, saveNameOk } from "nish/host/save-place";
 *
 *     const ok: boolean = saveNameOk("my-game"); // true
 *     // ["/home/ada", "/home/ada/.local", "/home/ada/.local/share",
 *     //  "/home/ada/.local/share/nish", "/home/ada/.local/share/nish/my-game"]
 *     const folders: string[] = saveFolders("linux", null, "/home/ada", null, "my-game");
 *
 * A program needs neither to keep a save: `saveOpen` calls both. They are here
 * for a program that shows the player where the save is.
 */

/** The longest name a save may have, in characters. */
const SAVE_NAME_LONGEST: i32 = 64

const isDigit = (c: i32): boolean => c >= 48 && c <= 57

const isLetter = (c: i32): boolean => c >= 97 && c <= 122

/**
 * Whether Windows keeps `name` for a device. A folder cannot have such a name
 * there, so no system takes one.
 */
const isDeviceName = (name: string): boolean => {
  if (name === "con" || name === "prn" || name === "aux" || name === "nul") {
    return true
  }
  return (
    name.length === 4 &&
    (name.startsWith("com") || name.startsWith("lpt")) &&
    isDigit(toI32(name.charCodeAt(3)))
  )
}

/**
 * Whether `name` may name a save: 1 to 64 lowercase letters, digits and `-`,
 * starting with a letter or a digit, and none of the names Windows keeps for
 * devices (`con`, `prn`, `aux`, `nul`, `com0` to `com9`, `lpt0` to `lpt9`).
 * The rule is the same on every target, so a name that works on one works on
 * all. No name it accepts holds a dot or a slash, so none leaves its folder.
 *
 * @param name - the name to test
 * @returns true when `saveOpen` takes it
 */
export const saveNameOk = (name: string): boolean => {
  const n: i32 = toI32(name.length)
  if (n < 1 || n > SAVE_NAME_LONGEST || name.startsWith("-")) {
    return false
  }
  for (let i: i32 = 0; i < n; i = i + 1) {
    const c: i32 = toI32(name.charCodeAt(i))
    if (!isLetter(c) && !isDigit(c) && c !== 45) {
      return false
    }
  }
  return !isDeviceName(name)
}

/** Whether `path` starts at a Windows drive's root (`C:\`) or names a share (`\\server`). */
const isWindowsAbsolute = (path: string): boolean => {
  if (path.startsWith("\\\\")) {
    return true
  }
  const drive: string = path.substring(1, 3)
  return drive === ":\\" || drive === ":/"
}

/** `base`, then each of `names` inside the one before it. */
const nested = (base: string, slash: string, names: readonly string[]): string[] => {
  const parts: string[] = [base]
  const folders: string[] = [base]
  for (const name of names) {
    parts.push(name)
    folders.push(parts.join(slash))
  }
  return folders
}

/**
 * The folders that lead to the save `name`, outermost first, from the folder
 * an environment variable names down to the save's own, which is the last. The
 * file inside it is `save.txt`. The folders above the one the variable names
 * are not among them, and `nish/host/save` does not make those.
 *
 * | `system` | The save's folder |
 * | --- | --- |
 * | `"linux"` | `$XDG_DATA_HOME/nish/<name>` when that is an absolute path, else `$HOME/.local/share/nish/<name>` |
 * | `"android"` | as on Linux |
 * | `"darwin"` | `$HOME/Library/Application Support/nish/<name>` |
 * | `"win32"` | `%APPDATA%\nish\<name>` |
 *
 * @param system - what `process.platform` answers on that system
 * @param dataHome - the value of `XDG_DATA_HOME`, or null when it is unset
 * @param home - the value of `HOME`, or null when it is unset
 * @param appData - the value of `APPDATA`, or null when it is unset
 * @param name - the save's name, one `saveNameOk` accepts
 * @returns the folders, or an empty array when there is nowhere to keep a save:
 *   the name is refused, the system is another one, or the variable it needs
 *   is unset or is not an absolute path
 */
export const saveFolders = (
  system: string,
  dataHome: string | null,
  home: string | null,
  appData: string | null,
  name: string
): string[] => {
  if (!saveNameOk(name)) {
    return []
  }
  if (system === "win32") {
    return appData !== null && isWindowsAbsolute(appData) ? nested(appData, "\\", ["nish", name]) : []
  }
  const xdg: boolean = system === "linux" || system === "android"
  if (xdg && dataHome !== null && dataHome.startsWith("/")) {
    return nested(dataHome, "/", ["nish", name])
  }
  if (home === null || !home.startsWith("/")) {
    return []
  }
  if (xdg) {
    return nested(home, "/", [".local", "share", "nish", name])
  }
  return system === "darwin" ? nested(home, "/", ["Library", "Application Support", "nish", name]) : []
}
