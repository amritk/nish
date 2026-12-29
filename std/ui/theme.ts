/**
 * `nish/ui/theme`: how an interface looks, as one value.
 *
 *     import { darkTheme, lightTheme } from "nish/ui/theme"
 *
 *     ui.theme().set(darkTheme())      // the controls follow, in one flush
 *
 * A `Theme` holds the colours, the spacing scale, the corner radii, the
 * shadows, the type and the durations an app draws with. The app keeps the
 * theme it shows in a signal, `ui.theme()`, and everything that reads it there
 * follows a swap: a colour that changed marks paint, and a font size or a
 * space that changed marks layout.
 *
 * `lightTheme` and `darkTheme` are the presets. `themeFromTokens`
 * (`nish/ui/tokens`) makes a theme from a design token file, and
 * `nish run nish/ui/import-tokens` writes that theme as a module.
 *
 * **A theme is set, not edited.** Its fields can be written, and that is how a
 * program makes one of its own. A field written after the theme is in the
 * signal tells no control, because the signal compares the object, not what is
 * in it: some controls may show it later and others never. Make a new theme, and
 * set that.
 *
 * **Data that no control draws yet.** The controls of `nish/ui/controls` read
 * most of the colours, the spaces 3 and 5, the radii `sm` and `md`, and the font
 * size `md`. The other sizes are for the program's own nodes. The shadows, the durations, the font
 * family, the weights and the line heights are here for the program to read:
 * a node draws no shadow, and the app picks the font file itself, because a
 * family is a name and a name carries no font.
 *
 * This module imports nothing, so a program that only makes a theme links no
 * signals and no nodes.
 */

/** One layer of a shadow. */
export class Shadow {
  /** How opaque the colour is, from 0 to 1. */
  alpha: f64
  /** How far right of its box the shadow falls, in pixels. */
  x: f64
  /** How far below its box the shadow falls, in pixels. */
  y: f64
  /** How far the edge is blurred, in pixels. */
  blur: f64
  /** How much larger than its box the shadow is, in pixels. */
  spread: f64
  /** The colour, `0xrrggbb`. */
  color: i32
  /** Whether the shadow falls inside the box. */
  inset: boolean

  /**
   * Holds one shadow.
   *
   * @param color `0xrrggbb`.
   * @param alpha How opaque the colour is, from 0 to 1.
   * @param x How far the shadow is moved to the right, in pixels.
   * @param y How far it is moved down, in pixels.
   * @param blur How far its edge is softened, in pixels.
   * @param spread How much larger than the box it is on each side, in pixels.
   * @param inset Whether it falls inside the box.
   */
  constructor(color: i32, alpha: f64, x: f64, y: f64, blur: f64, spread: f64, inset: boolean) {
    this.color = color
    this.alpha = alpha
    this.x = x
    this.y = y
    this.blur = blur
    this.spread = spread
    this.inset = inset
  }
}

/** A text style: what a `typography` token holds. */
export class Typography {
  /** The font families, the one to try first at the front. */
  families: string[]
  /** The size, in pixels. */
  size: f64
  /** The weight, from 1 to 1000. */
  weight: f64
  /** The space added between letters, in pixels. */
  letterSpacing: f64
  /** The height of a line, as a multiple of the size. */
  lineHeight: f64

  /**
   * Holds one text style.
   *
   * @param families The font families, the one to try first at the front.
   * @param size The size of the text, in pixels.
   * @param weight The weight of the font, from 1 to 1000.
   * @param letterSpacing The space added after each letter, in pixels.
   * @param lineHeight The height of a line, as a multiple of the size.
   */
  constructor(families: string[], size: f64, weight: f64, letterSpacing: f64, lineHeight: f64) {
    this.families = families
    this.size = size
    this.weight = weight
    this.letterSpacing = letterSpacing
    this.lineHeight = lineHeight
  }
}

/** What kind of value a `ThemeToken` holds. */
export enum ThemeTokenType {
  /** `color` and `alpha`. */
  Color,
  /** `number`, in pixels. */
  Dimension,
  /** `texts`, the one to try first at the front. */
  FontFamily,
  /** `number`, from 1 to 1000. */
  FontWeight,
  /** `number`, in milliseconds. */
  Duration,
  /** `number`. */
  Number,
  /** `shadows`. */
  Shadow,
  /** `typography`. */
  Typography,
}

/**
 * One design token, resolved: its path and its value.
 *
 * One class for every type, so a theme's tokens are one list. `type` says which
 * field holds the value, and the others keep their defaults. The functions
 * below make one of each type.
 */
export class ThemeToken {
  /** The names of the groups and the token, joined by dots: `color.surface`. */
  path: string
  /** Which field below holds the value. */
  type: ThemeTokenType
  /** A colour's red, green and blue, `0xrrggbb`. */
  color: i32
  /** How opaque a colour is, from 0 to 1. */
  alpha: f64
  /** A dimension, a weight, a duration or a number. */
  number: f64
  /** A font family's names. */
  texts: string[]
  /** A shadow's layers, the top one first. */
  shadows: Shadow[]
  /** A text style, or null for every other type. */
  typography: Typography | null
  /** Whether the file marks the token as one to stop using. */
  deprecated: boolean
  /** What the file says about that, or `""`. */
  deprecation: string

  /**
   * Starts a token of `type` with nothing in it but opaque black.
   *
   * @param path The names of its groups and its own, joined with dots.
   * @param type The kind of value it holds.
   */
  constructor(path: string, type: ThemeTokenType) {
    this.path = path
    this.type = type
    this.color = 0
    this.alpha = 1.0
    this.number = 0.0
    this.texts = []
    this.shadows = []
    this.typography = null
    this.deprecated = false
    this.deprecation = ""
  }

  /**
   * Marks the token as one to stop using.
   *
   * @param reason What to use in its place, or `""`.
   * @returns This token.
   */
  deprecate(reason: string): ThemeToken {
    this.deprecated = true
    this.deprecation = reason
    return this
  }
}

/**
 * A `color` token.
 *
 * @param path The token's path.
 * @param color The colour, `0xrrggbb`.
 * @param alpha How opaque it is, from 0 to 1.
 * @returns The token.
 */
export const colorToken = (path: string, color: i32, alpha: f64): ThemeToken => {
  const t = new ThemeToken(path, ThemeTokenType.Color)
  t.color = color
  t.alpha = alpha
  return t
}

/**
 * A token whose value is one number: a `Dimension`, a `FontWeight`, a
 * `Duration` or a `Number`.
 *
 * @param path The token's path.
 * @param type Which of the four it is.
 * @param value The value, in the unit `type` names.
 * @returns The token.
 */
export const numberToken = (path: string, type: ThemeTokenType, value: f64): ThemeToken => {
  const t = new ThemeToken(path, type)
  t.number = value
  return t
}

/**
 * A `fontFamily` token.
 *
 * @param path The token's path.
 * @param families The names, the one to try first at the front.
 * @returns The token.
 */
export const fontFamilyToken = (path: string, families: string[]): ThemeToken => {
  const t = new ThemeToken(path, ThemeTokenType.FontFamily)
  t.texts = families
  return t
}

/**
 * A `shadow` token.
 *
 * @param path The token's path.
 * @param shadows The layers, the top one first.
 * @returns The token.
 */
export const shadowToken = (path: string, shadows: Shadow[]): ThemeToken => {
  const t = new ThemeToken(path, ThemeTokenType.Shadow)
  t.shadows = shadows
  return t
}

/**
 * A `typography` token.
 *
 * @param path The token's path.
 * @param style The text style.
 * @returns The token.
 */
export const typographyToken = (path: string, style: Typography): ThemeToken => {
  const t = new ThemeToken(path, ThemeTokenType.Typography)
  t.typography = style
  return t
}

/** The largest space, radius or font size a token can give the theme, in pixels. */
const THEME_PIXELS_MAX: f64 = 10000.0

/** The words for each type, as a token file spells them. */
const nameOfType = (type: ThemeTokenType): string => {
  switch (type) {
    case ThemeTokenType.Color:
      return "color"
    case ThemeTokenType.Dimension:
      return "dimension"
    case ThemeTokenType.FontFamily:
      return "fontFamily"
    case ThemeTokenType.FontWeight:
      return "fontWeight"
    case ThemeTokenType.Duration:
      return "duration"
    case ThemeTokenType.Number:
      return "number"
    case ThemeTokenType.Shadow:
      return "shadow"
    default:
      return "typography"
  }
}

/**
 * How an interface looks. A new one is the light preset; the module's comment
 * says how a program sets one.
 *
 * Every colour is `0xrrggbb` and opaque. Every length is in pixels.
 */
export class Theme {
  /** What the app is drawn on. `color.surface` */
  surface: i32
  /** `surface` under the pointer. `color.surface-hover` */
  surfaceHover: i32
  /** `surface` while it is pressed. `color.surface-pressed` */
  surfacePressed: i32
  /** Text and marks on `surface`. `color.on-surface` */
  onSurface: i32
  /** A button, and a control that is on. `color.primary` */
  primary: i32
  /** `primary` under the pointer. `color.primary-hover` */
  primaryHover: i32
  /** `primary` while it is pressed. `color.primary-pressed` */
  primaryPressed: i32
  /** Text and marks on `primary`. `color.on-primary` */
  onPrimary: i32
  /** The edge of a control that is off, and a line. `color.border` */
  border: i32
  /** `border` under the pointer. `color.border-hover` */
  borderHover: i32
  /** `border` while it is pressed. `color.border-pressed` */
  borderPressed: i32
  /** The ring round the node that has the keyboard. `color.focus` */
  focus: i32
  /** What cannot be undone, and what went wrong. `color.danger` */
  danger: i32
  /** `danger` under the pointer. `color.danger-hover` */
  dangerHover: i32
  /** `danger` while it is pressed. `color.danger-pressed` */
  dangerPressed: i32

  /** The corner of something small, as a checkbox. `radius.sm` */
  radiusSm: i32
  /** The corner of a button. `radius.md` */
  radiusMd: i32
  /** The corner of a panel. `radius.lg` */
  radiusLg: i32

  /** The spacing scale, nine steps; `spacing` reads one. `space.0` to `space.8` */
  spaces: i32[]

  /** The shadow of something just above the surface. `shadow.sm` */
  shadowSm: Shadow[]
  /** The shadow of a menu. `shadow.md` */
  shadowMd: Shadow[]
  /** The shadow of a dialog. `shadow.lg` */
  shadowLg: Shadow[]

  /** The font families, the one to try first at the front. `font.family` */
  fontFamilies: string[]
  /** The size of a caption. `font.size.sm` */
  fontSizeSm: i32
  /** The size of text, and of a button's label. `font.size.md` */
  fontSizeMd: i32
  /** The size of a heading. `font.size.lg` */
  fontSizeLg: i32
  /** The weight of text. `font.weight.regular` */
  weightRegular: i32
  /** The weight of a label. `font.weight.medium` */
  weightMedium: i32
  /** The weight of a heading. `font.weight.bold` */
  weightBold: i32
  /** A heading's line height, as a multiple of its size. `font.line-height.tight` */
  lineHeightTight: f64
  /** Text's line height, as a multiple of its size. `font.line-height.normal` */
  lineHeightNormal: f64

  /** How long a small change takes, in milliseconds. `duration.fast` */
  durationFast: f64
  /** How long a change takes, in milliseconds. `duration.normal` */
  durationNormal: f64
  /** How long a large change takes, in milliseconds. `duration.slow` */
  durationSlow: f64

  /** Every token `put` took, in order; `themeToken` finds one. */
  tokens: ThemeToken[]

  /** Starts as the light theme, with no tokens. */
  constructor() {
    this.surface = 0xffffff
    this.surfaceHover = 0xf3f4f6
    this.surfacePressed = 0xe5e7eb
    this.onSurface = 0x111827
    this.primary = 0x2563eb
    this.primaryHover = 0x1d4ed8
    this.primaryPressed = 0x1e40af
    this.onPrimary = 0xffffff
    this.border = 0x6b7280
    this.borderHover = 0x4b5563
    this.borderPressed = 0x374151
    this.focus = 0x2563eb
    this.danger = 0xdc2626
    this.dangerHover = 0xb91c1c
    this.dangerPressed = 0x991b1b
    this.spaces = [0, 2, 4, 6, 8, 12, 16, 24, 32]
    this.radiusSm = 4
    this.radiusMd = 6
    this.radiusLg = 12
    this.shadowSm = [new Shadow(0x000000, 0.1, 0.0, 1.0, 2.0, 0.0, false)]
    this.shadowMd = [new Shadow(0x000000, 0.15, 0.0, 4.0, 8.0, 0.0, false)]
    this.shadowLg = [new Shadow(0x000000, 0.2, 0.0, 12.0, 24.0, 0.0, false)]
    this.fontFamilies = ["sans-serif"]
    this.fontSizeSm = 13
    this.fontSizeMd = 16
    this.fontSizeLg = 22
    this.weightRegular = 400
    this.weightMedium = 500
    this.weightBold = 700
    this.lineHeightTight = 1.2
    this.lineHeightNormal = 1.5
    this.durationFast = 100.0
    this.durationNormal = 200.0
    this.durationSlow = 400.0
    this.tokens = []
  }

  /**
   * One step of the spacing scale.
   *
   * @param step The step, from 0 to 8.
   * @returns The space in pixels, or 0 for a step the scale does not have.
   */
  spacing(step: i32): i32 {
    const spaces = this.spaces
    return step >= 0 && step < toI32(spaces.length) ? spaces[step] : 0
  }

  /**
   * Takes a token: keeps it for `themeToken`, and gives its value to the field
   * its path names. A path that names no field is only kept, so a file can hold
   * tokens of its own.
   *
   * @param token The token.
   * @returns `""`, or what is wrong with the token for the field its path
   *     names; the theme is then as it was.
   */
  put(token: ThemeToken): string {
    const wrong = this.take(token)
    if (wrong === "") {
      this.tokens.push(token)
    }
    return wrong
  }

  /**
   * Gives the token's value to its field, or says why not. A token that does
   * not fit is tried on a theme made for the question, so this one is not
   * touched, and the names of the fields are written once.
   */
  private take(token: ThemeToken): string {
    const wants = wantedType(token.path, token.type)
    const wrong = token.type === wants ? outOfRange(token) : mistyped(token.type, wants)
    if (wrong !== "") {
      return new Theme().give(token) ? wrong : ""
    }
    this.give(token)
    return ""
  }

  /** Whether the token's path names a field, which then has its value. A path names a field of one setter only. */
  private give(token: ThemeToken): boolean {
    const { path, number } = token
    if (path === "font.family") {
      this.fontFamilies = token.texts
      return true
    }
    return (
      this.setColor(path, token.color) ||
      this.setPixels(path, toI32(Math.floor(number + 0.5))) ||
      this.setShadow(path, token.shadows) ||
      this.setWeight(path, toI32(number)) ||
      this.setLineHeight(path, number) ||
      this.setDuration(path, number)
    )
  }

  /** Whether `path` names a colour, which is then `v`. */
  private setColor(path: string, v: i32): boolean {
    if (path === "color.surface") {
      this.surface = v
    } else if (path === "color.surface-hover") {
      this.surfaceHover = v
    } else if (path === "color.surface-pressed") {
      this.surfacePressed = v
    } else if (path === "color.on-surface") {
      this.onSurface = v
    } else if (path === "color.primary") {
      this.primary = v
    } else if (path === "color.primary-hover") {
      this.primaryHover = v
    } else if (path === "color.primary-pressed") {
      this.primaryPressed = v
    } else if (path === "color.on-primary") {
      this.onPrimary = v
    } else if (path === "color.border") {
      this.border = v
    } else if (path === "color.border-hover") {
      this.borderHover = v
    } else if (path === "color.border-pressed") {
      this.borderPressed = v
    } else if (path === "color.focus") {
      this.focus = v
    } else if (path === "color.danger") {
      this.danger = v
    } else if (path === "color.danger-hover") {
      this.dangerHover = v
    } else if (path === "color.danger-pressed") {
      this.dangerPressed = v
    } else {
      return false
    }
    return true
  }

  /** Whether `path` names a space, a radius or a font size, which is then `v`. */
  private setPixels(path: string, v: i32): boolean {
    if (path === "radius.sm") {
      this.radiusSm = v
    } else if (path === "radius.md") {
      this.radiusMd = v
    } else if (path === "radius.lg") {
      this.radiusLg = v
    } else if (path === "font.size.sm") {
      this.fontSizeSm = v
    } else if (path === "font.size.md") {
      this.fontSizeMd = v
    } else if (path === "font.size.lg") {
      this.fontSizeLg = v
    } else if (path.startsWith("space.")) {
      const spaces = this.spaces
      for (let i: i32 = 0; i < toI32(spaces.length); i++) {
        if (path === `space.${i}`) {
          spaces[i] = v
          return true
        }
      }
      return false
    } else {
      return false
    }
    return true
  }

  /** Whether `path` names a shadow, which is then `v`. */
  private setShadow(path: string, v: Shadow[]): boolean {
    if (path === "shadow.sm") {
      this.shadowSm = v
    } else if (path === "shadow.md") {
      this.shadowMd = v
    } else if (path === "shadow.lg") {
      this.shadowLg = v
    } else {
      return false
    }
    return true
  }

  /** Whether `path` names a font weight, which is then `v`. */
  private setWeight(path: string, v: i32): boolean {
    if (path === "font.weight.regular") {
      this.weightRegular = v
    } else if (path === "font.weight.medium") {
      this.weightMedium = v
    } else if (path === "font.weight.bold") {
      this.weightBold = v
    } else {
      return false
    }
    return true
  }

  /** Whether `path` names a line height, which is then `v`. */
  private setLineHeight(path: string, v: f64): boolean {
    if (path === "font.line-height.tight") {
      this.lineHeightTight = v
    } else if (path === "font.line-height.normal") {
      this.lineHeightNormal = v
    } else {
      return false
    }
    return true
  }

  /** Whether `path` names a duration, which is then `v`. */
  private setDuration(path: string, v: f64): boolean {
    if (path === "duration.fast") {
      this.durationFast = v
    } else if (path === "duration.normal") {
      this.durationNormal = v
    } else if (path === "duration.slow") {
      this.durationSlow = v
    } else {
      return false
    }
    return true
  }
}

/** The type of the fields whose paths start as `path` does, or `type` when no field's does. */
const wantedType = (path: string, type: ThemeTokenType): ThemeTokenType => {
  if (path.startsWith("color.")) {
    return ThemeTokenType.Color
  }
  if (path.startsWith("space.") || path.startsWith("radius.") || path.startsWith("font.size.")) {
    return ThemeTokenType.Dimension
  }
  if (path.startsWith("shadow.")) {
    return ThemeTokenType.Shadow
  }
  if (path.startsWith("font.weight.")) {
    return ThemeTokenType.FontWeight
  }
  if (path.startsWith("font.line-height.")) {
    return ThemeTokenType.Number
  }
  if (path === "font.family") {
    return ThemeTokenType.FontFamily
  }
  return path.startsWith("duration.") ? ThemeTokenType.Duration : type
}

/** What `put` says of a value that no field of the token's type takes, or `""`. */
const outOfRange = (token: ThemeToken): string => {
  const { type, number } = token
  if (type === ThemeTokenType.Color && token.alpha !== 1.0) {
    return "is a colour of the theme, which is opaque, and its alpha is below 1"
  }
  if (type === ThemeTokenType.Dimension && !(number >= 0.0 && number <= THEME_PIXELS_MAX)) {
    return "is a length of the theme, which is from 0 to 10000 pixels"
  }
  if (type === ThemeTokenType.FontWeight && !(number >= 1.0 && number <= 1000.0)) {
    return "is a font weight, which is from 1 to 1000"
  }
  if (type === ThemeTokenType.Number && !(number >= 0.0)) {
    return "is a line height of the theme, which is not below 0"
  }
  if (type === ThemeTokenType.Duration && !(number >= 0.0)) {
    return "is a duration of the theme, which is not below 0"
  }
  return ""
}

/** What `put` says of a token whose type is not its field's. */
const mistyped = (type: ThemeTokenType, wants: ThemeTokenType): string =>
  `names a ${nameOfType(wants)} of the theme, and its type is ${nameOfType(type)}`

/**
 * The light preset: dark text on white.
 *
 * @returns A new theme.
 */
export const lightTheme = (): Theme => new Theme()

/**
 * The dark preset: light text on near black. Everything but the colours is the
 * light preset's, so a swap between the two marks no layout.
 *
 * @returns A new theme.
 */
export const darkTheme = (): Theme => {
  const t = new Theme()
  t.surface = 0x111827
  t.surfaceHover = 0x1f2937
  t.surfacePressed = 0x374151
  t.onSurface = 0xf9fafb
  t.primary = 0x60a5fa
  t.primaryHover = 0x93c5fd
  t.primaryPressed = 0x3b82f6
  t.onPrimary = 0x111827
  t.border = 0x9ca3af
  t.borderHover = 0xd1d5db
  t.borderPressed = 0x6b7280
  t.focus = 0x93c5fd
  t.danger = 0xf87171
  t.dangerHover = 0xfca5a5
  t.dangerPressed = 0xef4444
  return t
}

/**
 * The token of a path, whether or not the path names a field of the theme.
 *
 * @param theme The theme.
 * @param path The token's path, `color.brand.500`.
 * @returns The token `put` took last under that path, or null.
 */
export const themeToken = (theme: Theme, path: string): ThemeToken | null => {
  const tokens = theme.tokens
  for (let i = toI32(tokens.length) - 1; i >= 0; i--) {
    if (tokens[i].path === path) {
      return tokens[i]
    }
  }
  return null
}
