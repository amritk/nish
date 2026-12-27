// The cases of tests/json-schema-suite-format/cases.txt that nish/json-format,
// and so nish/json-schema with formats asserted, does not answer as the suite
// does. Every one is a string the suite calls invalid and this repo lets
// through. ../std_json_schema/suite.ts runs each case, and suite.ts here each
// `hostname` one; they fail on a disagreement that is not listed and on a
// listed case that agrees.
import { JftCase } from "./cases";

/** Why the `hostname` cases below disagree. */
const JFT_REASON_HOSTNAME: string =
  "nish/json-format does not decode an A-label's Punycode, and only the decoded label, most often with IDNA's tables, shows it is refused";
/** Why the `idn-email` cases below disagree. */
const JFT_REASON_IDN_EMAIL: string =
  "nish/json-format does not implement idn-email, whose domain is an idn-hostname, so the format is unknown and passes everything";
/** Why the `idn-hostname` cases below disagree. */
const JFT_REASON_IDN_HOSTNAME: string =
  "nish/json-format does not implement idn-hostname, which as a whole needs IDNA's code point tables, so the format is unknown and passes everything";

/** The `hostname` cases, each as its key and the test's name in the suite. */
const jftHostname = (): string[] => [
  "hostname/30 contains illegal char U+302E Hangul single dot tone mark",
  "hostname/31 Begins with a Spacing Combining Mark",
  "hostname/32 Begins with a Nonspacing Mark",
  "hostname/33 Begins with an Enclosing Mark",
  "hostname/36 Exceptions that are DISALLOWED, right-to-left chars",
  "hostname/37 Exceptions that are DISALLOWED, left-to-right chars",
  "hostname/38 MIDDLE DOT with no preceding 'l'",
  "hostname/39 MIDDLE DOT with nothing preceding",
  "hostname/40 MIDDLE DOT with no following 'l'",
  "hostname/41 MIDDLE DOT with nothing following",
  "hostname/43 Greek KERAIA not followed by Greek",
  "hostname/44 Greek KERAIA not followed by anything",
  "hostname/46 Hebrew GERESH not preceded by Hebrew",
  "hostname/47 Hebrew GERESH not preceded by anything",
  "hostname/49 Hebrew GERSHAYIM not preceded by Hebrew",
  "hostname/50 Hebrew GERSHAYIM not preceded by anything",
  "hostname/52 KATAKANA MIDDLE DOT with no Hiragana, Katakana, or Han",
  "hostname/53 KATAKANA MIDDLE DOT with no other characters",
  "hostname/57 Arabic-Indic digits mixed with Extended Arabic-Indic digits",
  "hostname/60 ZERO WIDTH JOINER not preceded by Virama",
  "hostname/61 ZERO WIDTH JOINER not preceded by anything",
  "hostname/65 contains \"--\" in the 3rd and 4th position",
];

/** The `idn-email` cases, each as its key and the test's name in the suite. */
const jftIdnEmail = (): string[] => [
  "idn-email/7 an invalid e-mail/idn e-mail address",
  "idn-email/16 a fullwidth commercial at is not a local-part separator",
  "idn-email/18 a domain label starting with a hyphen is not valid",
  "idn-email/19 a domain label ending with a hyphen is not valid",
  "idn-email/20 a domain starting with a dot is not valid",
  "idn-email/21 a domain ending with a dot is not valid",
  "idn-email/22 two subsequent dots inside the domain are not valid",
  "idn-email/23 domain is required",
];

/** The `idn-hostname` cases, each as its key and the test's name in the suite. */
const jftIdnHostname = (): string[] => [
  "idn-hostname/7 illegal first char U+302E Hangul single dot tone mark",
  "idn-hostname/8 contains illegal char U+302E Hangul single dot tone mark",
  "idn-hostname/10 a single label of 64 characters is too long",
  "idn-hostname/11 invalid label, correct Punycode",
  "idn-hostname/13 invalid Punycode",
  "idn-hostname/14 U-label contains \"--\" in the 3rd and 4th position",
  "idn-hostname/15 U-label starts with a dash",
  "idn-hostname/16 U-label ends with a dash",
  "idn-hostname/17 U-label starts and ends with a dash",
  "idn-hostname/18 Begins with a Spacing Combining Mark",
  "idn-hostname/19 Begins with a Nonspacing Mark",
  "idn-hostname/20 Begins with an Enclosing Mark",
  "idn-hostname/23 Exceptions that are DISALLOWED, right-to-left chars",
  "idn-hostname/24 Exceptions that are DISALLOWED, left-to-right chars",
  "idn-hostname/25 MIDDLE DOT with no preceding 'l'",
  "idn-hostname/26 MIDDLE DOT with nothing preceding",
  "idn-hostname/27 MIDDLE DOT with no following 'l'",
  "idn-hostname/28 MIDDLE DOT with nothing following",
  "idn-hostname/30 Greek KERAIA not followed by Greek",
  "idn-hostname/31 Greek KERAIA not followed by anything",
  "idn-hostname/33 Hebrew GERESH not preceded by Hebrew",
  "idn-hostname/34 Hebrew GERESH not preceded by anything",
  "idn-hostname/36 Hebrew GERSHAYIM not preceded by Hebrew",
  "idn-hostname/37 Hebrew GERSHAYIM not preceded by anything",
  "idn-hostname/39 KATAKANA MIDDLE DOT with no Hiragana, Katakana, or Han",
  "idn-hostname/40 KATAKANA MIDDLE DOT with no other characters",
  "idn-hostname/44 Arabic-Indic digits mixed with Extended Arabic-Indic digits",
  "idn-hostname/47 ZERO WIDTH JOINER not preceded by Virama",
  "idn-hostname/48 ZERO WIDTH JOINER not preceded by anything",
  "idn-hostname/57 empty string",
  "idn-hostname/58 trailing newline is invalid",
  "idn-hostname/59 leading space is invalid",
  "idn-hostname/60 space inside a label is invalid",
  "idn-hostname/65 a label of only Arabic-Indic digits is invalid",
  "idn-hostname/69 zero width non-joiner must pass at every occurrence",
  "idn-hostname/70 Bidi domain name with a digit-first label is invalid",
  "idn-hostname/71 label starting with a digit before a right-to-left letter is invalid",
  "idn-hostname/72 left-to-right label containing a right-to-left letter is invalid",
  "idn-hostname/73 right-to-left label mixing both digit types is invalid",
  "idn-hostname/74 A-label that decodes to a disallowed code point is invalid",
  "idn-hostname/75 A-label that decodes to a Bidi rule violation is invalid",
  "idn-hostname/76 a U-label whose A-label form is longer than 63 octets is invalid",
  "idn-hostname/77 empty label between two dots is invalid",
  "idn-hostname/78 a name longer than 253 characters is invalid",
  "idn-hostname/79 A-label that decodes to only ASCII is invalid",
  "idn-hostname/80 non-canonical Punycode that does not re-encode to itself is invalid",
  "idn-hostname/81 single dot",
  "idn-hostname/82 single ideographic full stop",
  "idn-hostname/83 single fullwidth full stop",
  "idn-hostname/84 single halfwidth ideographic full stop",
  "idn-hostname/89 leading dot",
  "idn-hostname/90 leading ideographic full stop",
  "idn-hostname/91 leading fullwidth full stop",
  "idn-hostname/92 leading halfwidth ideographic full stop",
  "idn-hostname/93 trailing dot",
  "idn-hostname/94 trailing ideographic full stop",
  "idn-hostname/95 trailing fullwidth full stop",
  "idn-hostname/96 trailing halfwidth ideographic full stop",
];

/** Every listed case of the format named, or none. */
export const jftListed = (format: string): string[] => {
  if (format === "hostname") {
    return jftHostname();
  }
  if (format === "idn-email") {
    return jftIdnEmail();
  }
  return format === "idn-hostname" ? jftIdnHostname() : [];
};

/** How many cases are listed, over every format. */
export const jftListedCount = (): i32 => toI32(jftHostname().length + jftIdnEmail().length + jftIdnHostname().length);

/** The reason a case of the format named is listed. */
export const jftReason = (format: string): string => {
  if (format === "hostname") {
    return JFT_REASON_HOSTNAME;
  }
  return format === "idn-email" ? JFT_REASON_IDN_EMAIL : JFT_REASON_IDN_HOSTNAME;
};

/** Whether `c` is listed, by its key and its name together. */
export const jftIsListed = (c: JftCase): boolean => jftListed(c.format).indexOf(`${c.key} ${c.description}`) >= 0;

/**
 * What is wrong with how `c` was answered, or "" when nothing is: it agrees
 * with the suite and is not listed, or disagrees and is. A listed case is one
 * the suite calls invalid: refusing valid text is a bug, never a listed limit.
 */
export const jftVerdict = (c: JftCase, agrees: boolean): string => {
  const listed: boolean = jftIsListed(c);
  if (listed && c.valid) {
    return `${c.key} ${c.description}: the suite calls it valid, and only invalid cases may be listed in disagree.ts`;
  }
  if (agrees && listed) {
    return `${c.key} ${c.description}: agrees with the suite now, so take it off disagree.ts (${jftReason(c.format)})`;
  }
  return agrees || listed ? "" : `${c.key} ${c.description}: disagrees with the suite and is not in disagree.ts`;
};
