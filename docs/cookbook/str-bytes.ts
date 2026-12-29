const firstByte = (s: string): i32 => s.charCodeAt(0)

const head = (s: string, n: i32): string => s.substring(0, n)

const has = (s: string, sub: string): boolean => s.startsWith(sub) || s.endsWith(sub)
