// WP99 S7: every C library function `variadicFormat` lists, passed an argument
// its format does not read, or the string a `scanf` would write through. The
// others the table counts have no format, so theirs is taken as it comes.
declare function argp_error(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function argp_failure(a: CPtr, b: CPtr, c: CPtr, last: string, ...args: CVarArg[]): i32
declare function asprintf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function clone(a: CPtr, b: CPtr, c: CPtr, last: string, ...args: CVarArg[]): i32
declare function dprintf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function err(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function errc(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function error(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function error_at_line(a: CPtr, b: CPtr, c: CPtr, d: CPtr, last: string, ...args: CVarArg[]): i32
declare function errx(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function execl(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function execle(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function execlp(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fcntl(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fcntl64(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fprintf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fscanf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fwprintf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function fwscanf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function ioctl(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function makecontext(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function mq_open(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function mremap(a: CPtr, b: CPtr, c: CPtr, last: string, ...args: CVarArg[]): i32
declare function obstack_printf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function open(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function open64(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function openat(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function openat64(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function prctl(last: string, ...args: CVarArg[]): i32
declare function printf(last: string, ...args: CVarArg[]): i32
declare function scanf(last: string, ...args: CVarArg[]): i32
declare function sem_open(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function semctl(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function setproctitle(last: string, ...args: CVarArg[]): i32
declare function snprintf(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function sprintf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function sscanf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function strfmon(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function strfmon_l(a: CPtr, b: CPtr, c: CPtr, last: string, ...args: CVarArg[]): i32
declare function swprintf(a: CPtr, b: CPtr, last: string, ...args: CVarArg[]): i32
declare function swscanf(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function syslog(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function ulimit(last: string, ...args: CVarArg[]): i32
declare function warn(last: string, ...args: CVarArg[]): i32
declare function warnc(a: CPtr, last: string, ...args: CVarArg[]): i32
declare function warnx(last: string, ...args: CVarArg[]): i32
declare function wprintf(last: string, ...args: CVarArg[]): i32
declare function wscanf(last: string, ...args: CVarArg[]): i32

const each = (p: CPtr): void => {
  argp_error(p, "%d", "ada")
  argp_failure(p, p, p, "%d", "ada")
  asprintf(p, "%d", "ada")
  clone(p, p, p, "%d", "ada")
  dprintf(p, "%d", "ada")
  err(p, "%d", "ada")
  errc(p, p, "%d", "ada")
  error(p, p, "%d", "ada")
  error_at_line(p, p, p, p, "%d", "ada")
  errx(p, "%d", "ada")
  execl(p, "%d", "ada")
  execle(p, "%d", "ada")
  execlp(p, "%d", "ada")
  fcntl(p, "%d", "ada")
  fcntl64(p, "%d", "ada")
  fprintf(p, "%d", "ada")
  fscanf(p, "%d", "ada")
  fwprintf(p, "%d", "ada")
  fwscanf(p, "%d", "ada")
  ioctl(p, "%d", "ada")
  makecontext(p, p, "%d", "ada")
  mq_open(p, "%d", "ada")
  mremap(p, p, p, "%d", "ada")
  obstack_printf(p, "%d", "ada")
  open(p, "%d", "ada")
  open64(p, "%d", "ada")
  openat(p, p, "%d", "ada")
  openat64(p, p, "%d", "ada")
  prctl("%d", "ada")
  printf("%d", "ada")
  scanf("%d", "ada")
  sem_open(p, "%d", "ada")
  semctl(p, p, "%d", "ada")
  setproctitle("%d", "ada")
  snprintf(p, p, "%d", "ada")
  sprintf(p, "%d", "ada")
  sscanf(p, "%d", "ada")
  strfmon(p, p, "%d", "ada")
  strfmon_l(p, p, p, "%d", "ada")
  swprintf(p, p, "%d", "ada")
  swscanf(p, "%d", "ada")
  syslog(p, "%d", "ada")
  ulimit("%d", "ada")
  warn("%d", "ada")
  warnc(p, "%d", "ada")
  warnx("%d", "ada")
  wprintf("%d", "ada")
  wscanf("%d", "ada")
}

export const main = (): i32 => 0
