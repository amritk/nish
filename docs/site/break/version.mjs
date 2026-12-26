// The compiler's version, alone in a file: it is all of the page that a release
// changes. build.mjs writes it into the built copy, and the Release PR rewrites
// that line and no other file here (.github/workflows/release-pr.yml), so a
// merge to main that rebuilds the game never conflicts with a locked Release PR.
// Nothing else a build writes may hold the version.

/** The compiler's version, as in src/driver/branding.ts; build.mjs fills it in. */
export const version = "0.76.0"
