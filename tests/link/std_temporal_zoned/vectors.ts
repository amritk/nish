// The cases `tests/link/std_temporal_zoned` runs, shared with `check.mjs`,
// which reads this file's strings and answers each with Node's own `Temporal`.
// A case is `operation|a|b`; `main.ts` says what each operation does. A parse
// that Temporal refuses with a `RangeError` answers `RangeError`. Every zone
// named here is in zones.zi, so the answers are the same under the vendored
// zoneinfo/ and under a machine's tzdata of 2026 or later.

/**
 * Every case, in the order expected.out lists their answers.
 *
 * @returns the cases
 */
export const zonedVectors = (): string[] => [
  // ZonedDateTime.from: UTC, an offset zone, an IANA zone, a zone named in
  // another case, a fraction, and the instant a `Z` pins.
  "zdt|2024-01-15T12:30:00[UTC]",
  "zdt|2024-01-15T12:30:00[utc]",
  "zdt|2024-01-15T12:30:00+05:30[+05:30]",
  "zdt|2024-01-15T12:30:00[+0530]",
  "zdt|2024-01-15T12:30:00[-08]",
  "zdt|2024-01-15T12:30:00[America/New_York]",
  "zdt|2024-01-15T12:30:00[america/new_york]",
  "zdt|2024-01-15T12:30:00.123456789-05:00[America/New_York]",
  "zdt|2024-01-15T17:30:00Z[America/New_York]",
  "zdt|2024-01-15[America/New_York]",
  "zdt|2024-01-15T12:30[Asia/Kolkata]",
  "zdt|2024-01-15T12:30:00+05:30[Asia/Kolkata][u-ca=iso8601]",
  "zdt|2024-01-15T12:30:00+05:30[!Asia/Kolkata]",
  "zdt|2024-01-15T12:30:00+05:30[!Asia/Kolkata][u-ca=iso8601]",
  // The US gap and fold: a time the spring change skips moves forward by the
  // gap, a time the autumn change repeats takes the earlier offset unless the
  // string's offset names the later.
  "zdt|2024-03-10T02:30:00[America/New_York]",
  "zdt|2024-03-10T01:59:59[America/New_York]",
  "zdt|2024-03-10T03:00:00[America/New_York]",
  "zdt|2024-11-03T01:30:00[America/New_York]",
  "zdt|2024-11-03T01:30:00-04:00[America/New_York]",
  "zdt|2024-11-03T01:30:00-05:00[America/New_York]",
  // The EU gap and fold, at 01:00 UTC.
  "zdt|2024-03-31T02:30:00[Europe/Berlin]",
  "zdt|2024-10-27T02:30:00[Europe/Berlin]",
  "zdt|2024-10-27T02:30:00+01:00[Europe/Berlin]",
  // Lord Howe changes by half an hour.
  "zdt|2024-10-06T02:15:00[Australia/Lord_Howe]",
  "zdt|2024-04-07T01:45:00[Australia/Lord_Howe]",
  "zdt|2024-04-07T01:45:00+10:30[Australia/Lord_Howe]",
  // A southern zone, in summer time across the new year.
  "zdt|2023-12-31T23:30:00[Australia/Sydney]",
  "zdt|2024-01-01T00:30:00[Australia/Sydney]",
  // Past 2037, where the rules come from the TZif footer.
  "zdt|2050-07-04T12:00:00[America/New_York]",
  "zdt|2099-03-08T02:30:00[America/New_York]",
  // What ZonedDateTime.from refuses: no zone, an offset the zone never has
  // there, a zone that is not one, a name the zoneinfo does not hold, an
  // out-of-range date, and a fixed zone with seconds.
  "zdt|2024-01-15T12:30:00",
  "zdt|2024-01-15T12:30:00Z",
  "zdt|2024-01-15T12:30:00+03:00[America/New_York]",
  "zdt|2024-01-15T12:30:00[Not/A_Zone]",
  "zdt|2024-01-15T12:30:00[../etc/passwd]",
  "zdt|2024-01-15T12:30:00[America/New_York",
  "zdt|2024-01-15T12:30:00[+05:30:10]",
  "zdt|2024-01-15T12:30:00[]",
  "zdt|275760-09-14T00:00:00[UTC]",
  // The fields Temporal's getters answer.
  "zdt.fields|2024-03-10T12:00:00[America/New_York]",
  "zdt.fields|2024-01-15T12:30:00.5[Asia/Kolkata]",
  "zdt.fields|1969-12-31T23:59:59.999[UTC]",
  // hoursInDay: 23 and 25 across the US changes, 24.5 at Lord Howe's autumn
  // change, and 24 on any other day.
  "zdt.hoursInDay|2024-03-10T12:00[America/New_York]",
  "zdt.hoursInDay|2024-11-03T12:00[America/New_York]",
  "zdt.hoursInDay|2024-07-01T12:00[America/New_York]",
  "zdt.hoursInDay|2024-04-07T12:00[Australia/Lord_Howe]",
  "zdt.hoursInDay|2024-10-06T12:00[Australia/Lord_Howe]",
  "zdt.hoursInDay|2024-01-15T12:00[+05:30]",
  // startOfDay: midnight, and Sao Paulo's 2018 change, which skipped it.
  "zdt.startOfDay|2024-03-10T12:00[America/New_York]",
  "zdt.startOfDay|2018-11-04T12:00[America/Sao_Paulo]",
  "zdt.startOfDay|2018-02-17T12:00[America/Sao_Paulo]",
  "zdt.hoursInDay|2018-11-04T12:00[America/Sao_Paulo]",
  // getTimeZoneTransition both ways, past the zone's last change, and in a
  // fixed zone.
  "zdt.next|2024-01-15T12:00[America/New_York]",
  "zdt.previous|2024-01-15T12:00[America/New_York]",
  "zdt.next|2024-03-10T03:00[America/New_York]",
  "zdt.previous|2024-03-10T03:00[America/New_York]",
  "zdt.next|2024-01-15T12:00[Asia/Kolkata]",
  "zdt.previous|2024-01-15T12:00[Asia/Kolkata]",
  "zdt.next|2024-01-15T12:00[America/Sao_Paulo]",
  "zdt.previous|2024-01-15T12:00[America/Sao_Paulo]",
  "zdt.next|2024-01-15T12:00[UTC]",
  "zdt.next|2050-01-15T12:00[Australia/Sydney]",
  // add and subtract: a day keeps the wall-clock time across a change, an
  // hour is an hour of the timeline, and a day landing in a gap moves forward.
  "zdt.add|2024-03-09T12:00[America/New_York]|P1D",
  "zdt.add|2024-03-09T12:00[America/New_York]|PT24H",
  "zdt.add|2024-03-09T02:30[America/New_York]|P1D",
  "zdt.add|2024-11-03T00:30[America/New_York]|PT1H",
  "zdt.add|2024-11-03T00:30[America/New_York]|PT2H",
  "zdt.add|2024-01-31T12:00[Europe/Berlin]|P1M",
  "zdt.add|2024-01-15T12:00[UTC]|P1Y2M3DT4H5M6.007008009S",
  "zdt.subtract|2024-03-11T12:00[America/New_York]|P1D",
  "zdt.subtract|2024-11-04T00:30[America/New_York]|PT24H",
  // until and since answer hours and smaller, Temporal's default for a
  // ZonedDateTime; the two may be in different zones.
  "zdt.until|2024-03-10T00:00[America/New_York]|2024-03-11T00:00[America/New_York]",
  "zdt.until|2024-11-03T00:00[America/New_York]|2024-11-04T00:00[America/New_York]",
  "zdt.since|2024-03-10T00:00[America/New_York]|2024-03-11T00:00[America/New_York]",
  "zdt.until|2024-01-15T12:00[Asia/Kolkata]|2024-01-15T12:00[UTC]",
  "zdt.until|2024-01-15T12:00:00.5[UTC]|2024-01-15T12:00:00.25[UTC]",
  // compare and equals: the instant decides compare; equals also wants the zone.
  "zdt.compare|2024-01-15T12:00+05:30[Asia/Kolkata]|2024-01-15T06:30[UTC]",
  "zdt.compare|2024-01-15T12:00[UTC]|2024-01-15T12:00[Asia/Kolkata]",
  "zdt.equals|2024-01-15T12:00+05:30[Asia/Kolkata]|2024-01-15T06:30[UTC]",
  "zdt.equals|2024-01-15T12:00[UTC]|2024-01-15T12:00[utc]",
  // withTimeZone keeps the instant.
  "zdt.withTimeZone|2024-01-15T12:00[UTC]|America/New_York",
  "zdt.withTimeZone|2024-01-15T12:00[UTC]|-03:30",
  // The plain values a ZonedDateTime gives, and the conversions to one.
  "zdt.toInstant|2024-11-03T01:30:00-05:00[America/New_York]",
  "zdt.epochNanoseconds|2024-03-10T12:00:00-04:00[America/New_York]",
  "zdt.epochNanoseconds|1969-12-31T18:59:59.999999999-05:00[America/New_York]",
  "zdt.toPlainDateTime|2024-11-03T01:30:00-05:00[America/New_York]",
  "instant.zoned|2024-03-10T07:00:00Z|America/New_York",
  "instant.zoned|2024-01-01T00:00:00Z|Asia/Kolkata",
  "instant.zoned|2024-01-01T00:00:00Z|+05:30",
  "date.zoned|2024-03-10|America/New_York",
  "date.zoned|2018-11-04|America/Sao_Paulo",
  "datetime.zoned|2024-03-10T02:30|America/New_York",
  "datetime.zoned|2024-11-03T01:30:00.5|America/New_York",
  "datetime.zoned|2024-01-15T12:00|Europe/Berlin",
  // Differences with options: a largest unit of a day or more counts calendar
  // days in the zone, so a DST day is one day; rounding is relative to the
  // receiver, the 23-hour day's length included.
  "zdt.until|2024-03-10T00:00[America/New_York]|2024-03-11T00:00[America/New_York]|largestUnit=day",
  "zdt.since|2024-03-10T00:00[America/New_York]|2024-03-11T00:00[America/New_York]|largestUnit=day",
  "zdt.until|2024-03-11T00:00[America/New_York]|2024-03-10T00:00[America/New_York]|largestUnit=day",
  "zdt.until|2024-11-03T00:00[America/New_York]|2024-11-04T00:00[America/New_York]|largestUnit=day",
  "zdt.until|2024-03-09T12:00[America/New_York]|2024-03-10T12:00[America/New_York]|largestUnit=day",
  "zdt.until|2024-03-09T12:00[America/New_York]|2024-03-10T11:00[America/New_York]|largestUnit=day",
  "zdt.until|2024-03-09T02:30[America/New_York]|2024-03-10T03:30[America/New_York]|largestUnit=day",
  "zdt.until|2020-01-15T03:14:30.5+05:30[+05:30]|2024-02-29T12:00+05:30[+05:30]|largestUnit=year",
  "zdt.until|2020-01-15T03:14:30.5+05:30[+05:30]|2024-02-29T12:00+05:30[+05:30]|largestUnit=month",
  "zdt.since|2020-01-15T03:14:30.5+05:30[+05:30]|2024-02-29T12:00+05:30[+05:30]|largestUnit=year,smallestUnit=hour,roundingMode=floor",
  "zdt.until|2024-01-01T00:00[Europe/Berlin]|2024-12-31T23:00[Europe/Berlin]|largestUnit=month,smallestUnit=month,roundingMode=halfExpand",
  "zdt.until|2024-03-10T00:00[America/New_York]|2024-03-11T00:00[America/New_York]|largestUnit=day,smallestUnit=day,roundingMode=halfExpand",
  "zdt.until|2024-03-10T00:00[America/New_York]|2024-03-10T13:00[America/New_York]|largestUnit=day,smallestUnit=day,roundingMode=halfExpand",
  "zdt.until|2024-01-15T12:00[Asia/Kolkata]|2024-01-15T12:00[UTC]|largestUnit=minute",
  "zdt.until|2024-01-15T12:00[Asia/Kolkata]|2024-01-16T12:00[UTC]|smallestUnit=hour,roundingMode=ceil",
  // round: a day rounds by the day's length in the zone; smaller units round
  // the wall-clock time and keep the offset when it is still one of the zone's.
  "zdt.round|2024-03-10T01:40[America/New_York]|smallestUnit=day",
  "zdt.round|2024-03-10T13:00[America/New_York]|smallestUnit=day",
  "zdt.round|2024-03-10T12:00[America/New_York]|smallestUnit=day",
  "zdt.round|2024-11-03T12:29[America/New_York]|smallestUnit=day",
  "zdt.round|2024-03-10T01:40[America/New_York]|smallestUnit=hour",
  "zdt.round|2024-11-03T01:40-04:00[America/New_York]|smallestUnit=hour,roundingMode=floor",
  "zdt.round|2024-11-03T01:40-05:00[America/New_York]|smallestUnit=hour,roundingMode=floor",
  "zdt.round|2024-01-15T12:34:56.789[Asia/Kolkata]|smallestUnit=minute,roundingIncrement=15",
  "zdt.round|2024-01-15T12:34:56.789[Asia/Kolkata]|smallestUnit=millisecond,roundingMode=trunc",
  "zdt.round|2024-10-06T01:45[Australia/Lord_Howe]|smallestUnit=hour",
  "zdt.locale|2024-03-10T02:30:00[America/New_York]",
]
