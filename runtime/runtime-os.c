/* Nish runtime, the operating system half: files, directories, subprocesses,
 * the environment, the clock, and which machine this is.
 *
 * Split out of runtime.c so that the two halves can be measured apart. Every
 * function here wraps a system call, which is the reason it has to be C at all:
 * the language cannot express `openat` or `posix_spawnp`, so the surface a
 * program uses to reach the operating system grows in this file and nowhere
 * else. runtime.c holds what every program touches whatever it does — the
 * arena, strings, arrays, number formatting, the panics — and that is a closed
 * set. Before the split the two shared one `.text*` budget, so a new syscall
 * wrapper raised the ceiling over the arena and the string functions as well,
 * and the number a reader saw for "the runtime" moved for a reason that had
 * nothing to do with it. Each file now carries its own measured ceiling in
 * tests/runtime-budgets.js; docs/wp7-runtime.md §"Runtime additions and budget"
 * has both rows and the reasoning.
 *
 * What a linked binary pays is unchanged: `-ffunction-sections
 * -Wl,--gc-sections` drops every function no program calls, whichever
 * translation unit defined it, and the symbol names are the same frozen ABI
 * they were.
 *
 * The declarations come from nish.h, the public ABI header, rather than from a
 * private copy: this file calls three of the core's symbols (`nish_alloc_struct`,
 * `nish_str_new`, `nish_array_grow`) and shares two of its layouts, and
 * compiling against the header a C host sees is what keeps a definition here
 * from drifting from the contract it is published under.
 */
#ifdef _WIN32
/* Windows (WP79): the exit, `writeBytes` to stdout, the two clocks, the CPU
   and memory counts and which machine this is (S2), and files, directories,
   the environment, priorities and subprocesses (S3), on the wide Win32 API
   with UTF-8 paths (docs/wp79-windows-target.md §3.1 and §4). A subprocess
   with chosen descriptors (`spawnWithFds`) has no Windows form; the checker
   refuses it on this target (src/capabilities/capabilities.ts). */
#include <windows.h>
#include <aclapi.h>
#include <bcrypt.h>
#include <wincrypt.h>
#include <errno.h>
#include <fcntl.h>
#include <io.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <wchar.h>

#include "nish.h"

void nish_exit(int32_t code) { exit(code); }

/* Every active logical CPU on the machine, in every processor group, capped
   by a positive `NISH_NUM_THREADS` as on the other hosts, and at least 1. The
   process's affinity mask is not read: a process confined to fewer CPUs still
   sees the machine's count. */
int64_t nish_cpu_online(void) {
  int64_t n = (int64_t)GetActiveProcessorCount(ALL_PROCESSOR_GROUPS);
  if (n < 1) n = 1;
  const char *env = getenv("NISH_NUM_THREADS");
  if (env) {
    char *end;
    long long want = strtoll(env, &end, 10);
    if (end != env && *end == 0 && want > 0 && want < n) n = (int64_t)want;
  }
  return n;
}

/* `totalMemory()`: the machine's physical memory, or -1 when it does not say. */
int64_t nish_total_memory(void) {
  MEMORYSTATUSEX m;
  m.dwLength = sizeof m;
  return GlobalMemoryStatusEx(&m) ? (int64_t)m.ullTotalPhys : -1;
}

/* `monotonicNanos()`: the performance counter in nanoseconds. The counter's
   frequency is fixed at boot, and the split into whole seconds and a
   remainder keeps the multiply inside an i64 for any uptime. */
int64_t nish_monotonic_nanos(void) {
  LARGE_INTEGER c, f;
  QueryPerformanceCounter(&c);
  QueryPerformanceFrequency(&f);
  int64_t s = c.QuadPart / f.QuadPart, r = c.QuadPart % f.QuadPart;
  return s * 1000000000 + r * 1000000000 / f.QuadPart;
}

/* `wallClockNanos()`: nanoseconds since the Unix epoch, from the 100 ns ticks
   since 1601 that `GetSystemTimePreciseAsFileTime` answers. */
int64_t nish_wall_clock_nanos(void) {
  FILETIME ft;
  GetSystemTimePreciseAsFileTime(&ft);
  int64_t t = (int64_t)(((uint64_t)ft.dwHighDateTime << 32) | ft.dwLowDateTime);
  return (t - 116444736000000000LL) * 100;
}

/* `writeBytes(bytes, off, len)` (nish:io): the bytes `[off, off + len)` on
   stdout, which the runtime has put in binary mode, through msvcrt's `_write`
   in chunks its `unsigned` count holds, finishing a short write. It answers
   `len`, or the negative errno of the write that failed (`-EIO` for one that
   wrote nothing), as on the other hosts. */
int32_t nish_write_bytes(const nish_array *bytes, int64_t off, int64_t len) {
  if (len == 0) return 0;
  const char *p = bytes->data + off;
  int64_t done = 0;
  while (done < len) {
    int64_t left = len - done;
    int k = _write(1, p + done, (unsigned)(left < (1 << 30) ? left : (1 << 30)));
    if (k <= 0) return k < 0 && errno > 0 ? -errno : -EIO;
    done += k;
  }
  return (int32_t)len;
}

/* ---- Files, directories, the environment and subprocesses (WP79 S3,
   docs/wp79-windows-target.md §3.1 and §4). Every answer is the one the POSIX
   half below gives, in Linux's errno numbering whatever the host: the numbers
   are written as literals, since msvcrt's <errno.h> spells some differently
   (its ENOTEMPTY is 41) and has no ELOOP. Paths are UTF-8 and reach the wide
   API through `nish_wpath`; nothing goes through the ANSI code page. */

#define NISH_LENGTH_MAX 2147483647
#define NISH_PIPED_CAP (16u << 20)

/* The errno a Win32 error stands for, in Linux's numbering (§4.4). An error
   with no row is EIO (5). */
static int nish_win_errno(DWORD e) {
  switch (e) {
  case ERROR_FILE_NOT_FOUND:
  case ERROR_PATH_NOT_FOUND:
  case ERROR_INVALID_DRIVE:
  case ERROR_BAD_NETPATH:
  case ERROR_BAD_NET_NAME: return 2;
  case ERROR_ACCESS_DENIED:
  case ERROR_WRITE_PROTECT: return 13;
  case ERROR_PRIVILEGE_NOT_HELD: return 1;
  case ERROR_FILE_EXISTS:
  case ERROR_ALREADY_EXISTS: return 17;
  case ERROR_DIR_NOT_EMPTY: return 39;
  case ERROR_SHARING_VIOLATION:
  case ERROR_LOCK_VIOLATION: return 16;
  case ERROR_DIRECTORY: return 20;
  case ERROR_FILENAME_EXCED_RANGE: return 36;
  case ERROR_INVALID_HANDLE: return 9;
  case ERROR_TOO_MANY_OPEN_FILES: return 24;
  case ERROR_DISK_FULL:
  case ERROR_HANDLE_DISK_FULL: return 28;
  case ERROR_NOT_SAME_DEVICE: return 18;
  case ERROR_CANT_RESOLVE_FILENAME: return 40;
  case ERROR_NOT_ENOUGH_MEMORY:
  case ERROR_OUTOFMEMORY: return 12;
  case ERROR_INVALID_PARAMETER:
  case ERROR_INVALID_NAME:
  case ERROR_BAD_PATHNAME: return 22;
  default: return 5;
  }
}

/* The streaming reads' set (docs/wp44-streaming-files.md §3), as
   `nish_fs_err` keeps it on the other hosts: any other errno is -5. */
static int32_t nish_win_fs_err(int e) {
  switch (e) {
  case 2: case 6: case 9: case 13: case 20: case 21: case 22: case 23: case 24: case 29: case 36: case 40: return -e;
  default: return -5;
  }
}

static int nish_wlower(wchar_t c) { return c >= L'A' && c <= L'Z' ? c + 32 : c; }

/* Whether `[s, s + n)` names a device (§4.1): CON, PRN, AUX, NUL, CONIN$,
   CONOUT$, or COM or LPT and one digit, a superscript 1 to 3 among them,
   compared without case on the part before the first `.` with trailing spaces
   dropped, since Windows resolves `nul.txt` and `NUL ` to the device. */
static int nish_win_device(const wchar_t *s, size_t n) {
  size_t k = 0;
  while (k < n && s[k] != L'.') k++;
  while (k > 0 && s[k - 1] == L' ') k--;
  static const wchar_t *names[] = { L"con", L"prn", L"aux", L"nul", L"conin$", L"conout$" };
  for (size_t i = 0; i < sizeof names / sizeof *names; i++) {
    size_t m = wcslen(names[i]), j = 0;
    if (m != k) continue;
    while (j < m && nish_wlower(s[j]) == names[i][j]) j++;
    if (j == m) return 1;
  }
  if (k == 4) {
    int com = nish_wlower(s[0]) == 'c' && nish_wlower(s[1]) == 'o' && nish_wlower(s[2]) == 'm';
    int lpt = nish_wlower(s[0]) == 'l' && nish_wlower(s[1]) == 'p' && nish_wlower(s[2]) == 't';
    wchar_t d = s[3];
    if ((com || lpt) && ((d >= L'0' && d <= L'9') || d == 0xB9 || d == 0xB2 || d == 0xB3)) return 1;
  }
  return 0;
}

/* A UTF-8 string as a fresh NUL-terminated UTF-16 one, or 0 with `*err` 22
   (EINVAL) for bytes that are not UTF-8 and 2 for a NUL inside it. */
static wchar_t *nish_wide(const nish_str *s, int *err) {
  if (s->len > 32767 * 3) { *err = 36; return 0; }
  if (strlen(s->data) != s->len) { *err = 2; return 0; }
  int n = s->len ? MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s->data, (int)s->len, 0, 0) : 0;
  if (s->len && n <= 0) { *err = 22; return 0; }
  wchar_t *w = malloc(((size_t)n + 1) * sizeof *w);
  if (!w) { *err = 12; return 0; }
  if (n) MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, s->data, (int)s->len, w, n);
  w[n] = 0;
  return w;
}

/* A path for the wide API (§4.1), or 0 with an errno in `*err` before any
   Win32 call that touches the file system: 2 for an empty path or one holding
   a NUL, 22 for bytes that are not UTF-8, for `*?<>"|`, a `:` past the drive,
   a component ending in `.` or a space, a device name, or a `\\?\` or `\\.\`
   prefix the caller wrote, and 36 past 32767 units. `/` becomes `\`. A path of
   248 units or more, CreateDirectoryW's limit and below MAX_PATH, is made
   absolute and given the `\\?\` (or `\\?\UNC\`) prefix, which lifts the limit. */
static wchar_t *nish_wpath(const nish_str *path, int *err) {
  if (path->len == 0) { *err = 2; return 0; }
  wchar_t *w = nish_wide(path, err);
  if (!w) return 0;
  size_t n = wcslen(w);
  if (n > 32767) { free(w); *err = 36; return 0; }
  for (size_t i = 0; i < n; i++)
    if (w[i] == L'/') w[i] = L'\\';
  if (n >= 4 && w[0] == L'\\' && w[1] == L'\\' && (w[2] == L'?' || w[2] == L'.') && w[3] == L'\\') { free(w); *err = 22; return 0; }
  size_t start = n >= 2 && w[1] == L':' && ((w[0] | 32) >= L'a' && (w[0] | 32) <= L'z') ? 2 : 0;
  for (size_t i = 0; i < n; i++) {
    wchar_t c = w[i];
    if (c < 32 || c == L'*' || c == L'?' || c == L'<' || c == L'>' || c == L'"' || c == L'|' || (c == L':' && i >= start)) { free(w); *err = 22; return 0; }
  }
  for (size_t i = start; i < n;) {
    while (i < n && w[i] == L'\\') i++;
    size_t b = i;
    while (i < n && w[i] != L'\\') i++;
    size_t m = i - b;
    if (m == 0 || (m == 1 && w[b] == L'.') || (m == 2 && w[b] == L'.' && w[b + 1] == L'.')) continue;
    if (w[i - 1] == L'.' || w[i - 1] == L' ' || nish_win_device(w + b, m)) { free(w); *err = 22; return 0; }
  }
  if (n < 248) return w;
  DWORD full = GetFullPathNameW(w, 0, 0, 0);
  wchar_t *f = full ? malloc(((size_t)full + 8) * sizeof *f) : 0;
  if (!f) { free(w); *err = full ? 12 : 22; return 0; }
  int unc = 0;
  DWORD got = GetFullPathNameW(w, full, f + 8, 0);
  free(w);
  if (!got || got >= full) { free(f); *err = 22; return 0; }
  wchar_t *p = f + 8;
  if (p[0] == L'\\' && p[1] == L'\\') { unc = 1; p += 2; }
  const wchar_t *pre = unc ? L"\\\\?\\UNC\\" : L"\\\\?\\";
  size_t pl = wcslen(pre);
  memmove(f + pl, p, (wcslen(p) + 1) * sizeof *f);
  memcpy(f, pre, pl * sizeof *f);
  return f;
}

/* UTF-16 to an arena string; a lone surrogate becomes U+FFFD (§4.1), so one
   such name cannot fail a whole directory listing. */
static nish_str *nish_from_wide(const wchar_t *w, int n) {
  int m = n ? WideCharToMultiByte(CP_UTF8, 0, w, n, 0, 0, 0, 0) : 0;
  if (n && m <= 0) return 0;
  nish_str *s = nish_alloc_struct(8 + (uint64_t)m + 1);
  if (m) WideCharToMultiByte(CP_UTF8, 0, w, n, s->data, m, 0, 0);
  s->len = (uint64_t)m;
  s->data[m] = 0;
  return s;
}

/* Whether a reparse tag is a link the POSIX writers' `O_NOFOLLOW` refuses
   (§4.3): a symbolic link or a junction. Other tags (a OneDrive placeholder,
   a deduplicated file) are files and open as usual. */
static int nish_win_link_tag(DWORD tag) { return tag == IO_REPARSE_TAG_SYMLINK || tag == IO_REPARSE_TAG_MOUNT_POINT; }

/* CreateFileW for the runtime's file calls: sharing read, write and delete,
   as a POSIX descriptor never locks a file. Every `writer` opens the path
   itself with FILE_FLAG_OPEN_REPARSE_POINT, and refuses a symbolic link or
   junction there with ELOOP (40), closing what it opened (§4.3, the POSIX
   writers' `O_NOFOLLOW`); any other reparse tag, a WSL symbolic link
   (IO_REPARSE_TAG_LX_SYMLINK) included, is opened as the file it is. A directory, which CreateFileW refuses without
   FILE_FLAG_BACKUP_SEMANTICS, answers EISDIR (21), or ELOOP for a writer whose
   path is a link to one. 0 and the errno in `*err` on failure. */
static HANDLE nish_open_w(const wchar_t *w, DWORD access, DWORD disp, DWORD flags, SECURITY_ATTRIBUTES *sa, int writer, int *err) {
  DWORD f = FILE_ATTRIBUTE_NORMAL | flags | (writer ? FILE_FLAG_OPEN_REPARSE_POINT : 0);
  HANDLE h = CreateFileW(w, access | (writer ? FILE_READ_ATTRIBUTES : 0), FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, sa, disp, f, 0);
  if (h == INVALID_HANDLE_VALUE) {
    DWORD e = GetLastError();
    DWORD at = e == ERROR_ACCESS_DENIED ? GetFileAttributesW(w) : INVALID_FILE_ATTRIBUTES;
    if (at != INVALID_FILE_ATTRIBUTES && (at & FILE_ATTRIBUTE_DIRECTORY)) {
      *err = 21;
      if (writer && (at & FILE_ATTRIBUTE_REPARSE_POINT)) {
        WIN32_FIND_DATAW d;
        HANDLE fh = FindFirstFileW(w, &d);
        if (fh != INVALID_HANDLE_VALUE) {
          if (nish_win_link_tag(d.dwReserved0)) *err = 40;
          FindClose(fh);
        }
      }
    } else {
      *err = nish_win_errno(e);
    }
    return 0;
  }
  /* CreateFileW's last error tells an OPEN_ALWAYS caller whether the file
     was there before; keep it past the tag query. */
  DWORD opened = GetLastError();
  if (writer) {
    FILE_ATTRIBUTE_TAG_INFO t;
    if (!GetFileInformationByHandleEx(h, FileAttributeTagInfo, &t, sizeof t)) {
      *err = nish_win_errno(GetLastError());
      CloseHandle(h);
      return 0;
    }
    if ((t.FileAttributes & FILE_ATTRIBUTE_REPARSE_POINT) && nish_win_link_tag(t.ReparseTag)) {
      *err = 40;
      CloseHandle(h);
      return 0;
    }
  }
  SetLastError(opened);
  return h;
}

/* The whole file at `path` into a fresh arena string, with the POSIX half's
   answers: EISDIR for a directory, EFBIG past NISH_LENGTH_MAX. A file whose
   size the disk does not say (a pipe, a console) is read to its end. */
static int32_t nish_read_into(const nish_str *path, nish_str **out) {
  *out = 0;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return err;
  HANDLE h = nish_open_w(w, GENERIC_READ, OPEN_EXISTING, 0, 0, 0, &err);
  free(w);
  if (!h) return err;
  int32_t rc = 0;
  if (GetFileType(h) == FILE_TYPE_DISK) {
    LARGE_INTEGER size;
    if (!GetFileSizeEx(h, &size)) rc = nish_win_errno(GetLastError());
    else if (size.QuadPart > NISH_LENGTH_MAX) rc = 27;
    else {
      uint64_t len = (uint64_t)size.QuadPart, got = 0;
      nish_str *s = nish_alloc_struct(8 + len + 1);
      while (got < len) {
        DWORD k = 0;
        if (!ReadFile(h, s->data + got, (DWORD)(len - got), &k, 0)) { rc = nish_win_errno(GetLastError()); break; }
        if (k == 0) break;
        got += k;
      }
      if (!rc) {
        s->len = got;
        s->data[got] = 0;
        *out = s;
      }
    }
  } else {
    nish_array a = { 0, 0, 0 };
    for (;;) {
      if (a.len == a.cap) nish_array_grow(&a, 1);
      DWORD k = 0, room = (DWORD)(a.cap - a.len < (1u << 30) ? a.cap - a.len : (1u << 30));
      if (!ReadFile(h, a.data + a.len, room, &k, 0)) {
        DWORD e = GetLastError();
        if (e != ERROR_BROKEN_PIPE && e != ERROR_HANDLE_EOF) rc = nish_win_errno(e);
        break;
      }
      if (k == 0) break;
      a.len += k;
      if (a.len > NISH_LENGTH_MAX) { rc = 27; break; }
    }
    if (!rc) *out = nish_str_new(a.data ? a.data : "", a.len);
  }
  CloseHandle(h);
  return rc;
}

int32_t nish_read_bytes(const nish_str *path, nish_array **out) {
  nish_str *s;
  int32_t rc = nish_read_into(path, &s);
  *out = 0;
  if (rc) return rc;
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ s->len, s->len, s->data };
  *out = a;
  return 0;
}

int32_t nish_read_file(const nish_str *path, nish_str **out) { return nish_read_into(path, out); }

/* All `n` bytes to `h`, 0 or a negative errno (-EIO for a write of nothing). */
static int32_t nish_put_all_h(HANDLE h, const char *p, uint64_t n) {
  for (uint64_t done = 0; done < n;) {
    DWORD k = 0, want = (DWORD)(n - done < (1u << 30) ? n - done : (1u << 30));
    if (!WriteFile(h, p + done, want, &k, 0)) return -nish_win_errno(GetLastError());
    if (k == 0) return -5;
    done += k;
  }
  return 0;
}

/* Empty an open file: the POSIX writers' `O_TRUNC`, after the link test. */
static int32_t nish_truncate_h(HANDLE h) {
  LARGE_INTEGER z = { 0 };
  if (!SetFilePointerEx(h, z, 0, FILE_BEGIN) || !SetEndOfFile(h)) return -nish_win_errno(GetLastError());
  return 0;
}

/* `writeFileSync` and `appendFileSync` (text): a positive errno or 0. The
   file is opened at the path, refusing a link there (§4.3); a write opens
   with OPEN_ALWAYS and empties the file only after that test, and an append
   holds FILE_APPEND_DATA alone, so every write lands at the end. */
static int32_t nish_put_file(const nish_str *path, const char *data, uint64_t n, int append) {
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return err;
  DWORD access = append ? FILE_APPEND_DATA | SYNCHRONIZE : GENERIC_WRITE;
  HANDLE h = nish_open_w(w, access, OPEN_ALWAYS, 0, 0, 1, &err);
  free(w);
  if (!h) return err;
  int32_t r = append ? 0 : nish_truncate_h(h);
  if (!r) r = nish_put_all_h(h, data, n);
  CloseHandle(h);
  return -r;
}
#define NISH_PUT_TRUNCATE 0
#define NISH_PUT_APPEND 1

/* An absolute path for FILE_RENAME_INFO, which the NT layer resolves without
   a current directory. */
static wchar_t *nish_full_w(const wchar_t *w) {
  DWORD n = GetFullPathNameW(w, 0, 0, 0);
  wchar_t *f = n ? malloc((size_t)n * sizeof *f) : 0;
  if (f && (GetFullPathNameW(w, n, f, 0) == 0)) { free(f); f = 0; }
  return f;
}

/* mingw's FILE_INFO_BY_HANDLE_CLASS stops before these two Windows 10
   classes; the values are the SDK's. */
#define NISH_FILE_DISPOSITION_INFO_EX ((FILE_INFO_BY_HANDLE_CLASS)21)
#define NISH_FILE_RENAME_INFO_EX ((FILE_INFO_BY_HANDLE_CLASS)22)

/* `renameSync(from, to)` (§4.4): FileRenameInfoEx with POSIX semantics and
   replace, so a file another process holds open is still replaced, as
   rename(2) replaces it; a link at `from` is opened as itself and moved as a
   link. Where the volume or Windows version does not take the Ex form
   (ERROR_INVALID_PARAMETER, ERROR_NOT_SUPPORTED), MoveFileExW with
   MOVEFILE_REPLACE_EXISTING. Across volumes -EXDEV (18), nothing moved. */
int32_t nish_rename(const nish_str *from, const nish_str *to) {
  if (strlen(from->data) != from->len || strlen(to->data) != to->len) return -22;
  int err = 0;
  wchar_t *f = nish_wpath(from, &err);
  if (!f) return -err;
  wchar_t *t = nish_wpath(to, &err);
  if (!t) { free(f); return -err; }
  int32_t rc = 0;
  HANDLE h = CreateFileW(f, DELETE | SYNCHRONIZE, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, 0, OPEN_EXISTING,
                         FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_BACKUP_SEMANTICS, 0);
  wchar_t *full = h != INVALID_HANDLE_VALUE ? nish_full_w(t) : 0;
  if (h == INVALID_HANDLE_VALUE) rc = -nish_win_errno(GetLastError());
  else if (!full) rc = -22;
  else {
    size_t n = wcslen(full);
    size_t size = sizeof(FILE_RENAME_INFO) + n * sizeof(wchar_t);
    FILE_RENAME_INFO *info = calloc(1, size);
    if (!info) rc = -12;
    else {
      info->Flags = FILE_RENAME_FLAG_REPLACE_IF_EXISTS | FILE_RENAME_FLAG_POSIX_SEMANTICS;
      info->FileNameLength = (DWORD)(n * sizeof(wchar_t));
      memcpy(info->FileName, full, (n + 1) * sizeof(wchar_t));
      if (!SetFileInformationByHandle(h, NISH_FILE_RENAME_INFO_EX, info, (DWORD)size)) {
        DWORD e = GetLastError();
        if (e == ERROR_INVALID_PARAMETER || e == ERROR_NOT_SUPPORTED) rc = 1;
        else rc = -nish_win_errno(e);
      }
      free(info);
    }
  }
  free(full);
  if (h != INVALID_HANDLE_VALUE) CloseHandle(h);
  if (rc == 1) rc = MoveFileExW(f, t, MOVEFILE_REPLACE_EXISTING) ? 0 : -nish_win_errno(GetLastError());
  free(f);
  free(t);
  return rc;
}

/* `unlinkSync(path)` (§4.4): FileDispositionInfoEx with delete, POSIX
   semantics and the read-only attribute ignored, so the name goes at once
   even while another process holds the file and a 0444 file goes as unlink(2)
   removes one; FileDispositionInfo where the Ex form is refused. A link is
   removed, not the file it names. A directory is -EISDIR (21), as on Linux. */
int32_t nish_unlink(const nish_str *path) {
  if (strlen(path->data) != path->len) return -22;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return -err;
  HANDLE h = nish_open_w(w, DELETE | FILE_READ_ATTRIBUTES, OPEN_EXISTING, FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_BACKUP_SEMANTICS, 0, 0, &err);
  free(w);
  if (!h) return -err;
  /* Opened with backup semantics, so a link to a directory (a directory
     symlink or a junction) opens as itself and goes; a real directory is
     -EISDIR. */
  BY_HANDLE_FILE_INFORMATION bi;
  if (GetFileInformationByHandle(h, &bi) && (bi.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) && !(bi.dwFileAttributes & FILE_ATTRIBUTE_REPARSE_POINT)) {
    CloseHandle(h);
    return -21;
  }
  FILE_DISPOSITION_INFO_EX ex = { FILE_DISPOSITION_FLAG_DELETE | FILE_DISPOSITION_FLAG_POSIX_SEMANTICS | 0x10 /* IGNORE_READONLY_ATTRIBUTE */ };
  int32_t rc = 0;
  if (!SetFileInformationByHandle(h, NISH_FILE_DISPOSITION_INFO_EX, &ex, sizeof ex)) {
    DWORD e = GetLastError();
    if (e == ERROR_INVALID_PARAMETER || e == ERROR_NOT_SUPPORTED) {
      FILE_DISPOSITION_INFO d = { TRUE };
      if (!SetFileInformationByHandle(h, FileDispositionInfo, &d, sizeof d)) rc = -nish_win_errno(GetLastError());
    } else {
      rc = -nish_win_errno(e);
    }
  }
  CloseHandle(h);
  return rc;
}

int32_t nish_write_file_bytes(const nish_str *path, const nish_array *bytes) {
  if (strlen(path->data) != path->len) return -22;
  if (bytes->len > NISH_LENGTH_MAX) return -27;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return -err;
  HANDLE h = nish_open_w(w, GENERIC_WRITE, OPEN_ALWAYS, 0, 0, 1, &err);
  free(w);
  if (!h) return -err;
  int32_t r = nish_truncate_h(h);
  if (!r) r = nish_put_all_h(h, bytes->data, bytes->len);
  if (!CloseHandle(h) && r == 0) r = -nish_win_errno(GetLastError());
  return r < 0 ? r : (int32_t)bytes->len;
}

/* ---- Streaming reads: an msvcrt descriptor over the file's handle, so the
   number a program holds is the small integer the other hosts give and
   `_close` releases the handle with it. */
int32_t nish_file_open(const nish_str *path) {
  if (path->len == 0 || strlen(path->data) != path->len) return -2;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return nish_win_fs_err(err);
  HANDLE h = nish_open_w(w, GENERIC_READ, OPEN_EXISTING, 0, 0, 0, &err);
  free(w);
  if (!h) return nish_win_fs_err(err);
  if (GetFileType(h) != FILE_TYPE_DISK) { CloseHandle(h); return -22; }
  int fd = _open_osfhandle((intptr_t)h, _O_RDONLY | _O_BINARY);
  if (fd < 0) { CloseHandle(h); return -24; }
  return fd;
}

/* `fileCreate(path)`: opened as `nish_put_file` opens a file to truncate it,
   behind a descriptor as a streaming read is, or a negative errno. */
int32_t nish_file_create(const nish_str *path) {
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return -err;
  HANDLE h = nish_open_w(w, GENERIC_WRITE, OPEN_ALWAYS, 0, 0, 1, &err);
  free(w);
  if (!h) return -err;
  int32_t r = nish_truncate_h(h);
  int fd = r ? r : _open_osfhandle((intptr_t)h, _O_BINARY);
  if (fd >= 0) return fd;
  CloseHandle(h);
  return r ? r : -24;
}

/* A `FileWriter`'s write: 0 or a positive errno, as `writeFileSync` answers. */
int32_t nish_file_write(int32_t fd, const char *data, int64_t n) {
  return -nish_put_all_h((HANDLE)_get_osfhandle(fd), data, (uint64_t)n);
}

int32_t nish_file_read_at(int32_t fd, nish_array *buf, int64_t off, int64_t len, int64_t pos) {
  if (pos < 0 || len > INT64_MAX - pos) return -22;
  if (len == 0) return 0;
  if (fd < 0) return -9;
  HANDLE h = (HANDLE)_get_osfhandle(fd);
  if (h == INVALID_HANDLE_VALUE) return -9;
  OVERLAPPED ov = { 0 };
  ov.Offset = (DWORD)(uint64_t)pos;
  ov.OffsetHigh = (DWORD)((uint64_t)pos >> 32);
  DWORD k = 0;
  if (!ReadFile(h, buf->data + off, (DWORD)(len < (1 << 30) ? len : (1 << 30)), &k, &ov)) {
    DWORD e = GetLastError();
    return e == ERROR_HANDLE_EOF ? 0 : nish_win_fs_err(nish_win_errno(e));
  }
  return (int32_t)k;
}

int64_t nish_file_size(int32_t fd) {
  if (fd < 0) return -9;
  HANDLE h = (HANDLE)_get_osfhandle(fd);
  if (h == INVALID_HANDLE_VALUE) return -9;
  LARGE_INTEGER s;
  return GetFileSizeEx(h, &s) ? (int64_t)s.QuadPart : nish_win_fs_err(nish_win_errno(GetLastError()));
}

/* `fileOpenNoLinks`: no call here refuses a reparse point in every component
   of a path, so the caller takes its other way (-38, `ENOSYS`). */
int32_t nish_file_open_no_links(const nish_str *path) { (void)path; return -38; }

/* `fileMtime(fd)`: the open file's last write time, as `nish_stat_mtime_into`
   answers a path's. */
int32_t nish_file_mtime(int32_t fd, double *out) {
  if (fd < 0) return 9;
  HANDLE h = (HANDLE)_get_osfhandle(fd);
  FILETIME w;
  if (h == INVALID_HANDLE_VALUE) return 9;
  if (!GetFileTime(h, 0, 0, &w)) return -nish_win_fs_err(nish_win_errno(GetLastError()));
  int64_t t = (int64_t)(((uint64_t)w.dwHighDateTime << 32) | w.dwLowDateTime);
  *out = (double)(t - 116444736000000000LL) / 1e4;
  return 0;
}

int32_t nish_file_close(int32_t fd) {
  if (fd < 0) return -9;
  return _close(fd) == 0 ? 0 : -9;
}

/* ---- An owner-only DACL (§4.2): the mode's group and other bits are clear,
   so the file or directory gets a protected DACL with one entry, full access
   for the user this process runs as, and inherits nothing from its parent.
   `nish_owner_sd` fills `sd` and answers the ACL to free, or 0 and an errno. */
static PACL nish_owner_sd(SECURITY_DESCRIPTOR *sd, int dir, int *err) {
  HANDLE tok;
  if (!OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &tok)) { *err = nish_win_errno(GetLastError()); return 0; }
  union { TOKEN_USER u; char b[sizeof(TOKEN_USER) + SECURITY_MAX_SID_SIZE]; } tu;
  DWORD got = 0;
  BOOL ok = GetTokenInformation(tok, TokenUser, &tu, sizeof tu, &got);
  CloseHandle(tok);
  if (!ok) { *err = nish_win_errno(GetLastError()); return 0; }
  PSID sid = tu.u.User.Sid;
  DWORD size = sizeof(ACL) + sizeof(ACCESS_ALLOWED_ACE) + GetLengthSid(sid);
  PACL acl = malloc(size);
  if (!acl) { *err = 12; return 0; }
  DWORD inherit = dir ? OBJECT_INHERIT_ACE | CONTAINER_INHERIT_ACE : 0;
  if (!InitializeAcl(acl, size, ACL_REVISION) || !AddAccessAllowedAceEx(acl, ACL_REVISION, inherit, FILE_ALL_ACCESS, sid) ||
      !InitializeSecurityDescriptor(sd, SECURITY_DESCRIPTOR_REVISION) || !SetSecurityDescriptorDacl(sd, TRUE, acl, FALSE) ||
      !SetSecurityDescriptorControl(sd, SE_DACL_PROTECTED, SE_DACL_PROTECTED)) {
    *err = nish_win_errno(GetLastError());
    free(acl);
    return 0;
  }
  return acl;
}

/* The mode writers (§4.2): `writeFileSync(path, data, mode)` and
   `createFileSync`. A mode outside 0..0777 is -EINVAL first, as elsewhere.
   With the group and other bits clear the file is created with the owner-only
   DACL, and a file already there gets it (SetSecurityInfo, which needs
   WRITE_DAC: a file this user may write but not re-permission answers -EACCES
   untouched) before a byte of it is cut. A mode without 0200 leaves the file
   read-only once written. `exclusive` is CREATE_NEW: -EEXIST for anything at
   the path, a link included; a winner whose write fails removes the file. */
static int32_t nish_put_file_mode(const nish_str *path, const nish_str *data, int exclusive, int32_t mode) {
  if (strlen(path->data) != path->len || mode < 0 || mode > 0777) return -22;
  if (data->len > NISH_LENGTH_MAX) return -27;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return -err;
  int owner = (mode & 077) == 0;
  SECURITY_DESCRIPTOR sd;
  SECURITY_ATTRIBUTES sa = { sizeof sa, &sd, FALSE };
  PACL acl = owner ? nish_owner_sd(&sd, 0, &err) : 0;
  if (owner && !acl) { free(w); return -err; }
  DWORD access = GENERIC_WRITE | (owner ? WRITE_DAC | READ_CONTROL : 0);
  HANDLE h = nish_open_w(w, access, exclusive ? CREATE_NEW : OPEN_ALWAYS, 0, owner ? &sa : 0, 1, &err);
  int32_t r = h ? 0 : -err;
  int existed = h && !exclusive && GetLastError() == ERROR_ALREADY_EXISTS;
  if (!r && existed && owner &&
      SetSecurityInfo(h, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION | PROTECTED_DACL_SECURITY_INFORMATION, 0, 0, acl, 0) != ERROR_SUCCESS)
    r = -13;
  if (!r && !exclusive) r = nish_truncate_h(h);
  if (!r) r = nish_put_all_h(h, data->data, data->len);
  if (!r) {
    FILE_BASIC_INFO b;
    if (GetFileInformationByHandleEx(h, FileBasicInfo, &b, sizeof b)) {
      DWORD want = mode & 0200 ? b.FileAttributes & ~FILE_ATTRIBUTE_READONLY : b.FileAttributes | FILE_ATTRIBUTE_READONLY;
      if (want != b.FileAttributes) {
        b.FileAttributes = want ? want : FILE_ATTRIBUTE_NORMAL;
        if (!SetFileInformationByHandle(h, FileBasicInfo, &b, sizeof b)) r = -nish_win_errno(GetLastError());
      }
    }
  }
  if (h && !CloseHandle(h) && r == 0) r = -nish_win_errno(GetLastError());
  if (r < 0 && h && exclusive) DeleteFileW(w);
  free(acl);
  free(w);
  return r < 0 ? r : (int32_t)data->len;
}

int32_t nish_write_file_mode(const nish_str *path, const nish_str *data, int32_t mode) { return nish_put_file_mode(path, data, 0, mode); }
int32_t nish_create_file_exclusive(const nish_str *path, const nish_str *data, int32_t mode) { return nish_put_file_mode(path, data, 1, mode); }

/* `mkdirSyncMode(path, mode)`: one directory, the owner-only DACL (inherited
   by what is created inside it) when the mode's group and other bits are
   clear, the parent's inherited DACL otherwise. */
int32_t nish_mkdir_mode(const nish_str *path, int32_t mode) {
  if (strlen(path->data) != path->len || mode < 0 || mode > 0777) return -22;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return -err;
  int owner = (mode & 077) == 0;
  SECURITY_DESCRIPTOR sd;
  SECURITY_ATTRIBUTES sa = { sizeof sa, &sd, FALSE };
  PACL acl = owner ? nish_owner_sd(&sd, 1, &err) : 0;
  int32_t r = owner && !acl ? -err : CreateDirectoryW(w, owner ? &sa : 0) ? 0 : -nish_win_errno(GetLastError());
  free(acl);
  free(w);
  return r;
}

/* What the path names, following links, as stat(2) does: 0 and `*d`, or an
   errno. FILE_FLAG_BACKUP_SEMANTICS opens a directory; access 0 asks for no
   right to the file's data. */
static int nish_win_stat(const nish_str *path, BY_HANDLE_FILE_INFORMATION *d) {
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return err;
  HANDLE h = CreateFileW(w, 0, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, 0, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, 0);
  free(w);
  if (h == INVALID_HANDLE_VALUE) return nish_win_errno(GetLastError());
  int r = GetFileInformationByHandle(h, d) ? 0 : nish_win_errno(GetLastError());
  CloseHandle(h);
  return r;
}

_Bool nish_is_dir(const nish_str *path) {
  BY_HANDLE_FILE_INFORMATION d;
  return nish_win_stat(path, &d) == 0 && (d.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY);
}

int32_t nish_mkdir_status(const nish_str *path) {
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (w) {
    err = CreateDirectoryW(w, 0) ? 0 : nish_win_errno(GetLastError());
    free(w);
  }
  if (!err) return 0;
  return nish_is_dir(path) ? 0 : err;
}

_Bool nish_mkdir(const nish_str *path) { return nish_mkdir_status(path) == 0; }

/* `readdirSync(path)`: the names in the directory, `.` and `..` left out,
   sorted by byte, as the POSIX half sorts them. */
int32_t nish_readdir_list(const nish_str *path, nish_array **out) {
  *out = 0;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return err;
  size_t n = wcslen(w);
  wchar_t *pat = malloc((n + 3) * sizeof *pat);
  if (!pat) { free(w); return 12; }
  memcpy(pat, w, n * sizeof *pat);
  free(w);
  if (n && pat[n - 1] != L'\\') pat[n++] = L'\\';
  pat[n++] = L'*';
  pat[n] = 0;
  WIN32_FIND_DATAW d;
  HANDLE fh = FindFirstFileExW(pat, FindExInfoBasic, &d, FindExSearchNameMatch, 0, FIND_FIRST_EX_LARGE_FETCH);
  free(pat);
  if (fh == INVALID_HANDLE_VALUE) {
    DWORD e = GetLastError();
    /* A path that names a file is ENOTDIR, as opendir(3) answers. */
    if (e == ERROR_PATH_NOT_FOUND || e == ERROR_INVALID_NAME) {
      BY_HANDLE_FILE_INFORMATION st;
      if (nish_win_stat(path, &st) == 0 && !(st.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY)) return 20;
    }
    return nish_win_errno(e);
  }
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ 0, 0, 0 };
  int rc = 0;
  do {
    const wchar_t *nm = d.cFileName;
    if ((nm[0] == L'.' && nm[1] == 0) || (nm[0] == L'.' && nm[1] == L'.' && nm[2] == 0)) continue;
    nish_str *s = nish_from_wide(nm, (int)wcslen(nm));
    if (!s) { rc = 22; break; }
    if (a->len == a->cap) nish_array_grow(a, sizeof(nish_str *));
    ((nish_str **)a->data)[a->len++] = s;
  } while (FindNextFileW(fh, &d));
  if (!rc && GetLastError() != ERROR_NO_MORE_FILES) rc = nish_win_errno(GetLastError());
  FindClose(fh);
  if (rc) return rc;
  nish_str **v = (nish_str **)a->data;
  uint64_t i = a->len / 2, end = a->len;
  while (end > 1) {
    nish_str *s;
    if (i) {
      s = v[--i];
    } else {
      s = v[--end];
      v[end] = v[0];
    }
    uint64_t j = i, c;
    while ((c = 2 * j + 1) < end) {
      if (c + 1 < end && strcmp(v[c]->data, v[c + 1]->data) < 0) c++;
      if (strcmp(s->data, v[c]->data) >= 0) break;
      v[j] = v[c];
      j = c;
    }
    v[j] = s;
  }
  *out = a;
  return 0;
}

nish_array *nish_readdir(const nish_str *path) {
  nish_array *a;
  nish_readdir_list(path, &a);
  return a;
}

/* `getenv(name)` (§3.1): GetEnvironmentVariableW, so a value is read as
   UTF-16 and given back as UTF-8 whatever the code page; null for a variable
   that is not set, or a name holding a NUL or `=`. */
nish_str *nish_getenv(const nish_str *name) {
  int err = 0;
  if (name->len == 0 || memchr(name->data, '=', name->len)) return 0;
  wchar_t *w = nish_wide(name, &err);
  if (!w) return 0;
  nish_str *s = 0;
  DWORD cap = 256;
  for (;;) {
    wchar_t *buf = malloc((size_t)cap * sizeof *buf);
    if (!buf) break;
    SetLastError(0);
    DWORD n = GetEnvironmentVariableW(w, buf, cap);
    if (n == 0 && GetLastError() == ERROR_ENVVAR_NOT_FOUND) { free(buf); break; }
    if (n < cap) {
      s = nish_from_wide(buf, (int)n);
      free(buf);
      break;
    }
    free(buf);
    cap = n;
  }
  free(w);
  return s;
}

/* `realpathSync(path)` (§4.1): the final path of the file the path opens,
   links followed, as `C:/x/y` or `//server/share/x`. */
int32_t nish_realpath_into(const nish_str *path, nish_str **out) {
  *out = 0;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return err;
  HANDLE h = CreateFileW(w, 0, FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, 0, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, 0);
  free(w);
  if (h == INVALID_HANDLE_VALUE) return nish_win_errno(GetLastError());
  DWORD n = GetFinalPathNameByHandleW(h, 0, 0, FILE_NAME_NORMALIZED | VOLUME_NAME_DOS);
  wchar_t *buf = n ? malloc(((size_t)n + 1) * sizeof *buf) : 0;
  int rc = 0;
  if (!buf) rc = n ? 12 : nish_win_errno(GetLastError());
  else if ((n = GetFinalPathNameByHandleW(h, buf, n + 1, FILE_NAME_NORMALIZED | VOLUME_NAME_DOS)) == 0) rc = nish_win_errno(GetLastError());
  CloseHandle(h);
  if (!rc) {
    wchar_t *p = buf;
    if (!wcsncmp(p, L"\\\\?\\UNC\\", 8)) {
      p += 6;
      p[0] = L'\\';
      p[1] = L'\\';
    } else if (!wcsncmp(p, L"\\\\?\\", 4)) {
      p += 4;
    }
    for (wchar_t *q = p; *q; q++)
      if (*q == L'\\') *q = L'/';
    *out = nish_from_wide(p, (int)wcslen(p));
    if (!*out) rc = 22;
  }
  free(buf);
  return rc;
}

nish_str *nish_realpath(const nish_str *path) {
  nish_str *s;
  nish_realpath_into(path, &s);
  return s;
}

/* `statMtimeSync(path)`: the last write time in milliseconds since the Unix
   epoch, links followed. */
int32_t nish_stat_mtime_into(const nish_str *path, double *out) {
  BY_HANDLE_FILE_INFORMATION d;
  int e = nish_win_stat(path, &d);
  if (e) return e;
  int64_t t = (int64_t)(((uint64_t)d.ftLastWriteTime.dwHighDateTime << 32) | d.ftLastWriteTime.dwLowDateTime);
  *out = (double)(t - 116444736000000000LL) / 1e4;
  return 0;
}

double nish_stat_mtime(const nish_str *path) {
  double ms;
  return nish_stat_mtime_into(path, &ms) == 0 ? ms : __builtin_nan("");
}

/* PATHEXT's extensions, `.COM;.EXE;.BAT;.CMD` when it is not set, into a
   fresh string the caller frees. */
static wchar_t *nish_pathext(void) {
  DWORD n = GetEnvironmentVariableW(L"PATHEXT", 0, 0);
  wchar_t *p = malloc(((size_t)(n ? n : 1) + 32) * sizeof *p);
  if (!p) return 0;
  if (!n || !GetEnvironmentVariableW(L"PATHEXT", p, n)) wcscpy(p, L".COM;.EXE;.BAT;.CMD");
  return p;
}

/* Whether the last `.`-suffix of `w` is one of PATHEXT's entries, without case. */
static int nish_has_pathext(const wchar_t *w) {
  const wchar_t *dot = 0;
  for (const wchar_t *q = w; *q; q++) {
    if (*q == L'\\' || *q == L'/') dot = 0;
    else if (*q == L'.') dot = q;
  }
  if (!dot) return 0;
  wchar_t *list = nish_pathext();
  int hit = 0;
  for (wchar_t *e = list; list && *e && !hit;) {
    wchar_t *semi = wcschr(e, L';');
    size_t m = semi ? (size_t)(semi - e) : wcslen(e);
    if (m && m == wcslen(dot)) {
      size_t j = 0;
      while (j < m && nish_wlower(e[j]) == nish_wlower(dot[j])) j++;
      hit = j == m;
    }
    e += m + (semi ? 1 : 0);
  }
  free(list);
  return hit;
}

/* `isExecutableSync(path)` (§3.1): a regular file whose extension PATHEXT
   lists, which is what Windows runs by name. */
bool nish_is_executable(const nish_str *path) {
  BY_HANDLE_FILE_INFORMATION d;
  if (nish_win_stat(path, &d) || (d.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY)) return false;
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  bool r = w && nish_has_pathext(w);
  free(w);
  return r;
}

/* ---- Priorities (§3.1). */

/* A priority class as a rank on nice's scale: lower is more favoured. */
static int nish_class_rank(DWORD c) {
  switch (c) {
  case IDLE_PRIORITY_CLASS: return 2;
  case BELOW_NORMAL_PRIORITY_CLASS: return 1;
  case NORMAL_PRIORITY_CLASS: return 0;
  default: return -1;
  }
}

/* `setNice(n)`: 0..19 or -EINVAL, as on the other hosts; 0 is the normal
   class, 1 to 9 below normal and 10 to 19 idle. A class more favoured than
   the one the process has is -EACCES, as an unprivileged nice(2) is. */
int32_t nish_set_nice(int32_t n) {
  if (n < 0 || n > 19) return -22;
  int want = n == 0 ? 0 : n < 10 ? 1 : 2;
  DWORD cls = want == 0 ? NORMAL_PRIORITY_CLASS : want == 1 ? BELOW_NORMAL_PRIORITY_CLASS : IDLE_PRIORITY_CLASS;
  DWORD cur = GetPriorityClass(GetCurrentProcess());
  if (!cur) return -nish_win_errno(GetLastError());
  if (want < nish_class_rank(cur)) return -13;
  return SetPriorityClass(GetCurrentProcess(), cls) ? 0 : -nish_win_errno(GetLastError());
}

int32_t nish_set_idle_priority(void) {
  return SetPriorityClass(GetCurrentProcess(), IDLE_PRIORITY_CLASS) ? 0 : -nish_win_errno(GetLastError());
}

/* `setCpuAffinity(cpu)`: the calling thread to the one CPU, which must be in
   its current mask (the first processor group's 64): narrowing only, as the
   POSIX half allows, and -EINVAL for any other with the mask left as it was. */
int32_t nish_set_cpu_affinity(int32_t cpu) {
  if (cpu < 0 || cpu > 63) return -22;
  HANDLE t = GetCurrentThread();
  DWORD_PTR old = SetThreadAffinityMask(t, (DWORD_PTR)1 << cpu);
  if (!old) return GetLastError() == ERROR_INVALID_PARAMETER ? -22 : -nish_win_errno(GetLastError());
  if (!((old >> cpu) & 1)) {
    SetThreadAffinityMask(t, old);
    return -22;
  }
  return 0;
}

/* ---- Subprocesses (§4.6, §4.7). */

/* A child's exit code as spawnSync answers it: unchanged, except that the
   three that would read as the spawns' own -1, -2 and -3 are their low byte. */
static int32_t nish_win_exit_code(DWORD c) { return c >= 0xFFFFFFFDu ? (int32_t)(c & 0xFF) : (int32_t)c; }

/* Append `arg` to the command line `*b` by the MSVCRT rules (§4.6): as it is
   when it is not empty and holds no space, tab, newline or `"`; otherwise in
   quotes, with each `"` written `\"` and each run of `\` before a `"` (the
   closing one included) doubled. */
static int nish_quote(wchar_t **b, size_t *len, size_t *cap, const wchar_t *arg) {
  size_t n = wcslen(arg);
  size_t need = *len + 2 * n + 4;
  if (need > *cap) {
    size_t c = need * 2;
    wchar_t *nb = realloc(*b, c * sizeof *nb);
    if (!nb) return 0;
    *b = nb;
    *cap = c;
  }
  wchar_t *o = *b + *len;
  if (*len) *o++ = L' ';
  if (n && !wcspbrk(arg, L" \t\n\v\"")) {
    memcpy(o, arg, n * sizeof *o);
    o += n;
  } else {
    *o++ = L'"';
    for (size_t i = 0;; i++) {
      size_t slashes = 0;
      while (i < n && arg[i] == L'\\') { slashes++; i++; }
      if (i == n) {
        for (size_t k = 0; k < 2 * slashes; k++) *o++ = L'\\';
        break;
      }
      if (arg[i] == L'"') {
        for (size_t k = 0; k < 2 * slashes + 1; k++) *o++ = L'\\';
      } else {
        for (size_t k = 0; k < slashes; k++) *o++ = L'\\';
      }
      *o++ = arg[i];
    }
    *o++ = L'"';
  }
  *len = (size_t)(o - *b);
  return 1;
}

/* Whether `p` names a file to run: there, and not a directory. */
static int nish_win_runnable(const wchar_t *p) {
  DWORD a = GetFileAttributesW(p);
  return a != INVALID_FILE_ATTRIBUTES && !(a & FILE_ATTRIBUTE_DIRECTORY);
}

/* A batch file by its resolved name (§4.6): `.bat` or `.cmd` in any case,
   after the trailing dots and spaces Windows drops. CreateProcessW would run
   one through cmd.exe, which reparses the command line by its own rules. */
static int nish_win_batch(const wchar_t *p) {
  size_t n = wcslen(p);
  while (n && (p[n - 1] == L'.' || p[n - 1] == L' ')) n--;
  if (n < 4 || p[n - 4] != L'.') return 0;
  wchar_t e[3] = { (wchar_t)nish_wlower(p[n - 3]), (wchar_t)nish_wlower(p[n - 2]), (wchar_t)nish_wlower(p[n - 1]) };
  return (e[0] == 'b' && e[1] == 'a' && e[2] == 't') || (e[0] == 'c' && e[1] == 'm' && e[2] == 'd');
}

/* The program for `argv[0]` (§4.6), resolved here so CreateProcessW is
   always handed lpApplicationName and never searches on its own: a name with
   a separator or a drive is used as given; a bare name is tried in each PATH
   directory, as given and then with each PATHEXT extension. The current
   directory is searched only when PATH names it. 0 and `*err` 2 when nothing
   is found, and `*err` 22 for a `:` past the drive, as `nish_wpath` refuses
   one: `x.bat::$DATA` names the batch file's own stream and would slip past
   the extension test. */
static wchar_t *nish_win_resolve(const wchar_t *name, int *err) {
  size_t drive = ((name[0] | 32) >= L'a' && (name[0] | 32) <= L'z' && name[1] == L':') ? 2 : 0;
  if (wcschr(name + drive, L':')) { *err = 22; return 0; }
  if (wcschr(name, L'\\') || wcschr(name, L'/') || drive) {
    wchar_t *p = _wcsdup(name);
    if (!p) { *err = 12; return 0; }
    for (wchar_t *q = p; *q; q++)
      if (*q == L'/') *q = L'\\';
    if (nish_win_runnable(p)) return p;
    free(p);
    *err = 2;
    return 0;
  }
  *err = 2;
  DWORD pn = GetEnvironmentVariableW(L"PATH", 0, 0);
  wchar_t *path = pn ? malloc((size_t)pn * sizeof *path) : 0;
  if (!path || !GetEnvironmentVariableW(L"PATH", path, pn)) { free(path); return 0; }
  wchar_t *exts = nish_pathext();
  size_t nl = wcslen(name);
  wchar_t *found = 0;
  for (wchar_t *seg = path; *seg && !found;) {
    wchar_t *semi = wcschr(seg, L';');
    size_t dl = semi ? (size_t)(semi - seg) : wcslen(seg);
    wchar_t *next = seg + dl + (semi ? 1 : 0), *d = seg;
    if (dl >= 2 && d[0] == L'"' && d[dl - 1] == L'"') { d++; dl -= 2; }
    if (dl) {
      wchar_t *c = malloc((dl + nl + 40) * sizeof *c);
      if (!c) break;
      memcpy(c, d, dl * sizeof *c);
      size_t at = dl;
      if (c[at - 1] != L'\\' && c[at - 1] != L'/') c[at++] = L'\\';
      memcpy(c + at, name, (nl + 1) * sizeof *c);
      if (wcschr(name, L'.') && nish_win_runnable(c)) found = c;
      for (wchar_t *e = exts; !found && e && *e;) {
        wchar_t *es = wcschr(e, L';');
        size_t el = es ? (size_t)(es - e) : wcslen(e);
        if (el && el < 32) {
          memcpy(c + at + nl, e, el * sizeof *c);
          c[at + nl + el] = 0;
          if (nish_win_runnable(c)) found = c;
        }
        e += el + (es ? 1 : 0);
      }
      if (!found) free(c);
    }
    seg = next;
  }
  free(exts);
  free(path);
  return found;
}

/* Start `argv` with `std[0..2]` as its standard handles (each may be 0),
   answering the process handle in `*proc` and its pid, or a negative errno:
   -EINVAL for an empty argv, a NUL, bytes that are not UTF-8, a command line
   past 32767 units or a batch file, -ENOENT for a program not found. Only the
   three handles reach the child (PROC_THREAD_ATTRIBUTE_HANDLE_LIST), each as
   an inheritable copy made for this call and closed after it, so nothing else
   this process holds is inherited, whatever its inherit flag. */
static int32_t nish_win_start(const nish_array *argv, HANDLE std[3], HANDLE *proc) {
  if (argv->len == 0 || argv->len > 32767) return -22;
  const nish_str *const *av = (const nish_str *const *)argv->data;
  wchar_t *cmd = 0, *app = 0;
  size_t len = 0, cap = 0;
  int32_t rc = 0;
  for (uint64_t i = 0; i < argv->len && !rc; i++) {
    int err = 0;
    wchar_t *w = nish_wide(av[i], &err);
    if (!w) { rc = -22; break; }
    if (i == 0) {
      app = nish_win_resolve(w, &err);
      if (!app) rc = -err;
      else if (nish_win_batch(app)) rc = -22;
    }
    if (!rc && !nish_quote(&cmd, &len, &cap, w)) rc = -12;
    free(w);
  }
  if (!rc && len > 32766) rc = -22;
  if (!rc) cmd[len] = 0; /* nish_quote leaves room for it */
  HANDLE dup[3] = { 0, 0, 0 }, list[3];
  int n = 0;
  HANDLE self = GetCurrentProcess();
  for (int k = 0; k < 3 && !rc; k++) {
    if (!std[k] || std[k] == INVALID_HANDLE_VALUE) continue;
    if (!DuplicateHandle(self, std[k], self, &dup[k], 0, TRUE, DUPLICATE_SAME_ACCESS)) {
      dup[k] = 0;
      rc = -nish_win_errno(GetLastError());
      break;
    }
    list[n++] = dup[k];
  }
  LPPROC_THREAD_ATTRIBUTE_LIST attrs = 0;
  if (!rc && n) {
    SIZE_T size = 0;
    InitializeProcThreadAttributeList(0, 1, 0, &size);
    attrs = malloc(size);
    if (!attrs || !InitializeProcThreadAttributeList(attrs, 1, 0, &size)) {
      free(attrs);
      attrs = 0;
      rc = -12;
    } else if (!UpdateProcThreadAttribute(attrs, 0, PROC_THREAD_ATTRIBUTE_HANDLE_LIST, list, (SIZE_T)n * sizeof(HANDLE), 0, 0)) {
      rc = -nish_win_errno(GetLastError());
    }
  }
  PROCESS_INFORMATION pi;
  if (!rc) {
    STARTUPINFOEXW si;
    memset(&si, 0, sizeof si);
    si.StartupInfo.cb = sizeof si;
    si.StartupInfo.dwFlags = STARTF_USESTDHANDLES;
    si.StartupInfo.hStdInput = dup[0];
    si.StartupInfo.hStdOutput = dup[1];
    si.StartupInfo.hStdError = dup[2];
    si.lpAttributeList = attrs;
    if (!CreateProcessW(app, cmd, 0, 0, n > 0, CREATE_UNICODE_ENVIRONMENT | (attrs ? EXTENDED_STARTUPINFO_PRESENT : 0), 0, 0, &si.StartupInfo, &pi))
      rc = -nish_win_errno(GetLastError());
  }
  if (attrs) {
    DeleteProcThreadAttributeList(attrs);
    free(attrs);
  }
  for (int k = 0; k < 3; k++)
    if (dup[k]) CloseHandle(dup[k]);
  free(cmd);
  free(app);
  if (rc) return rc;
  CloseHandle(pi.hThread);
  *proc = pi.hProcess;
  return (int32_t)pi.dwProcessId;
}

/* This process's own standard handles, which a spawned child inherits. */
static void nish_win_std(HANDLE std[3]) {
  std[0] = GetStdHandle(STD_INPUT_HANDLE);
  std[1] = GetStdHandle(STD_OUTPUT_HANDLE);
  std[2] = GetStdHandle(STD_ERROR_HANDLE);
}

/* A file a spawnSyncTo stream goes to: created or emptied, a link at its
   name refused (§4.3), as the POSIX child opens it with O_NOFOLLOW. */
static HANDLE nish_win_redirect(const nish_str *path) {
  int err = 0;
  wchar_t *w = nish_wpath(path, &err);
  if (!w) return 0;
  HANDLE h = nish_open_w(w, GENERIC_WRITE, OPEN_ALWAYS, 0, 0, 1, &err);
  free(w);
  if (h && nish_truncate_h(h)) {
    CloseHandle(h);
    h = 0;
  }
  return h;
}

static int32_t nish_win_wait(HANDLE proc) {
  DWORD code;
  int32_t r = WaitForSingleObject(proc, INFINITE) == WAIT_OBJECT_0 && GetExitCodeProcess(proc, &code) ? nish_win_exit_code(code) : -1;
  CloseHandle(proc);
  return r;
}

static int32_t nish_spawn_impl(const nish_array *argv, const nish_str *out, const nish_str *err) {
  HANDLE std[3], proc, files[2] = { 0, 0 };
  nish_win_std(std);
  const nish_str *to[2] = { out, err };
  for (int k = 0; k < 2; k++) {
    if (!to[k]) continue;
    files[k] = nish_win_redirect(to[k]);
    if (!files[k]) {
      if (files[0]) CloseHandle(files[0]);
      return -1;
    }
    std[1 + k] = files[k];
  }
  int32_t pid = nish_win_start(argv, std, &proc);
  for (int k = 0; k < 2; k++)
    if (files[k]) CloseHandle(files[k]);
  return pid < 0 ? -1 : nish_win_wait(proc);
}

int32_t nish_spawn(const nish_array *argv) { return nish_spawn_impl(argv, 0, 0); }

int32_t nish_spawn_to(const nish_array *argv, const nish_str *out, const nish_str *err) {
  return nish_spawn_impl(argv, out->len ? out : 0, err->len ? err : 0);
}

/* The children `spawn` started and no `waitPid` has reaped: pid and process
   handle. The handle keeps the pid from being reused while it is held, so
   `kill` and `waitPid` reach the child the pid named when it started. */
static struct nish_child { DWORD pid; HANDLE h; } *nish_children;
static size_t nish_child_count, nish_child_cap;

static struct nish_child *nish_child_find(DWORD pid) {
  for (size_t i = 0; i < nish_child_count; i++)
    if (nish_children[i].pid == pid) return &nish_children[i];
  return 0;
}

int32_t nish_spawn_child(const nish_array *argv) {
  if (nish_child_count == nish_child_cap) {
    size_t c = nish_child_cap ? nish_child_cap * 2 : 8;
    struct nish_child *t = realloc(nish_children, c * sizeof *t);
    if (!t) return -12;
    nish_children = t;
    nish_child_cap = c;
  }
  HANDLE std[3], proc;
  nish_win_std(std);
  int32_t pid = nish_win_start(argv, std, &proc);
  if (pid < 0) return pid;
  nish_children[nish_child_count++] = (struct nish_child){ (DWORD)pid, proc };
  return pid;
}

/* A named pipe for one of spawnPiped's streams: the parent's end overlapped,
   the child's end synchronous. The name is fresh from BCryptGenRandom, the
   server is created with FILE_FLAG_FIRST_PIPE_INSTANCE and one instance and
   refuses remote clients, and the client must be this process: a pipe someone
   else reached first fails the call. `in` is the child's stdin: the parent
   writes. 0 on success. */
static int nish_win_pipe(int in, HANDLE *parent, HANDLE *child) {
  *parent = *child = 0; /* a failure leaves nothing for the caller to close */
  unsigned char r[16];
  if (BCryptGenRandom(0, r, sizeof r, BCRYPT_USE_SYSTEM_PREFERRED_RNG) != 0) return -1;
  wchar_t name[64] = L"\\\\.\\pipe\\nish-";
  size_t at = wcslen(name);
  for (int k = 0; k < 16; k++) {
    name[at++] = L"0123456789abcdef"[r[k] >> 4];
    name[at++] = L"0123456789abcdef"[r[k] & 15];
  }
  name[at] = 0;
  DWORD open = (in ? PIPE_ACCESS_OUTBOUND : PIPE_ACCESS_INBOUND) | FILE_FLAG_OVERLAPPED | FILE_FLAG_FIRST_PIPE_INSTANCE;
  *parent = CreateNamedPipeW(name, open, PIPE_TYPE_BYTE | PIPE_READMODE_BYTE | PIPE_WAIT | PIPE_REJECT_REMOTE_CLIENTS, 1, 65536, 65536, 0, 0);
  if (*parent == INVALID_HANDLE_VALUE) {
    *parent = 0;
    return -1;
  }
  *child = CreateFileW(name, in ? GENERIC_READ : GENERIC_WRITE, 0, 0, OPEN_EXISTING, 0, 0);
  ULONG pid = 0;
  if (*child == INVALID_HANDLE_VALUE || !GetNamedPipeClientProcessId(*parent, &pid) || pid != GetCurrentProcessId()) {
    if (*child != INVALID_HANDLE_VALUE) CloseHandle(*child);
    CloseHandle(*parent);
    *parent = *child = 0;
    return -1;
  }
  return 0;
}

/* One parent end of spawnPiped: its handle (0 once closed), the overlapped
   operation in flight on it, and whether one is. */
typedef struct {
  HANDLE h;
  OVERLAPPED ov;
  int busy;
} nish_wstream;

/* Close a stream, first cancelling and waiting out an operation in flight,
   whose buffer is the caller's. */
static void nish_wstream_close(nish_wstream *s) {
  if (!s->h) return;
  if (s->busy) {
    DWORD k;
    CancelIoEx(s->h, &s->ov);
    GetOverlappedResult(s->h, &s->ov, &k, TRUE);
    s->busy = 0;
  }
  CloseHandle(s->h);
  s->h = 0;
}

int32_t nish_spawn_piped_within(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err, int32_t timeout_ms) {
  int timed = timeout_ms >= 0;
  int64_t deadline = timed ? nish_monotonic_nanos() + (int64_t)timeout_ms * 1000000 : 0;
  nish_wstream s[3];
  HANDLE child[3] = { 0, 0, 0 }, proc = 0;
  memset(s, 0, sizeof s);
  int32_t rc = -1;
  for (int k = 0; k < 3; k++) {
    if (nish_win_pipe(k == 0, &s[k].h, &child[k])) {
      s[k].h = 0;
      goto done;
    }
    s[k].ov.hEvent = CreateEventW(0, TRUE, FALSE, 0);
    if (!s[k].ov.hEvent) goto done;
  }
  if (nish_win_start(argv, child, &proc) < 0) goto done;
  for (int k = 0; k < 3; k++) {
    CloseHandle(child[k]);
    child[k] = 0;
  }
  rc = 0;
  nish_array *dst[3] = { 0, out, err };
  uint64_t got[3] = { 0, 0, 0 }, sent = 0, n = in->len;
  if (!n) nish_wstream_close(&s[0]);
  while (s[0].h || s[1].h || s[2].h) {
    for (int k = 0; k < 3; k++) {
      if (!s[k].h || s[k].busy) continue;
      BOOL ok;
      ResetEvent(s[k].ov.hEvent);
      if (k == 0) {
        uint64_t left = n - sent;
        ok = WriteFile(s[0].h, in->data + sent, (DWORD)(left < 65536 ? left : 65536), 0, &s[0].ov);
      } else {
        nish_array *a = dst[k];
        if (a->len == a->cap) nish_array_grow(a, 1);
        uint64_t room = a->cap - a->len, left = NISH_PIPED_CAP + 1 - got[k];
        uint64_t want = room < left ? room : left;
        ok = ReadFile(s[k].h, a->data + a->len, (DWORD)(want < (1u << 30) ? want : (1u << 30)), 0, &s[k].ov);
      }
      if (ok || GetLastError() == ERROR_IO_PENDING) s[k].busy = 1;
      else nish_wstream_close(&s[k]);
    }
    HANDLE ev[3];
    int idx[3], m = 0;
    for (int k = 0; k < 3; k++)
      if (s[k].busy) { ev[m] = s[k].ov.hEvent; idx[m++] = k; }
    if (!m) continue;
    DWORD wait = INFINITE;
    if (timed) {
      int64_t left = deadline - nish_monotonic_nanos();
      if (left <= 0) { rc = -3; break; }
      wait = (DWORD)((left + 999999) / 1000000);
    }
    DWORD w = WaitForMultipleObjects((DWORD)m, ev, FALSE, wait);
    if (w == WAIT_TIMEOUT) { rc = -3; break; }
    if (w >= WAIT_OBJECT_0 + (DWORD)m) { rc = -1; break; }
    int k = idx[w - WAIT_OBJECT_0];
    DWORD done_k = 0;
    BOOL ok = GetOverlappedResult(s[k].h, &s[k].ov, &done_k, FALSE);
    s[k].busy = 0;
    if (!ok) { nish_wstream_close(&s[k]); continue; }
    if (k == 0) {
      sent += done_k;
      if (sent == n) nish_wstream_close(&s[0]);
    } else {
      dst[k]->len += done_k;
      got[k] += done_k;
      if (got[k] > NISH_PIPED_CAP) {
        dst[k]->len--;
        rc = -2;
        break;
      }
    }
  }
  for (int k = 0; k < 3; k++) nish_wstream_close(&s[k]);
  if (rc) TerminateProcess(proc, 137);
  if (timed && !rc) {
    int64_t left = deadline - nish_monotonic_nanos();
    if (left <= 0 || WaitForSingleObject(proc, (DWORD)((left + 999999) / 1000000)) == WAIT_TIMEOUT) {
      rc = -3;
      TerminateProcess(proc, 137);
    }
  }
  {
    DWORD code;
    if (WaitForSingleObject(proc, INFINITE) != WAIT_OBJECT_0 || !GetExitCodeProcess(proc, &code)) {
      if (!rc) rc = -1;
    } else if (!rc) {
      rc = nish_win_exit_code(code);
    }
  }
done:
  for (int k = 0; k < 3; k++) {
    nish_wstream_close(&s[k]);
    if (s[k].ov.hEvent) CloseHandle(s[k].ov.hEvent);
    if (child[k]) CloseHandle(child[k]);
  }
  if (proc) CloseHandle(proc);
  return rc;
}

int32_t nish_spawn_piped(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err) {
  return nish_spawn_piped_within(argv, in, out, err, -1);
}

/* `kill(pid, sig)` (§4.7). */
int32_t nish_kill(int32_t pid, int32_t sig) {
  if (pid <= 0 || !(sig == 0 || sig == 2 || sig == 9 || sig == 15)) return -22;
  if (sig == 2) return -95;
  struct nish_child *c = nish_child_find((DWORD)pid);
  HANDLE h = c ? c->h : OpenProcess(PROCESS_TERMINATE | SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION, FALSE, (DWORD)pid);
  if (!h) {
    DWORD e = GetLastError();
    return e == ERROR_ACCESS_DENIED ? -1 : e == ERROR_INVALID_PARAMETER ? -3 : -nish_win_errno(e);
  }
  int32_t rc = 0;
  if (WaitForSingleObject(h, 0) == WAIT_OBJECT_0) rc = c ? 0 : -3;
  else if (sig && !TerminateProcess(h, 128 + (UINT)sig)) rc = GetLastError() == ERROR_ACCESS_DENIED ? -1 : -nish_win_errno(GetLastError());
  if (!c) CloseHandle(h);
  return rc;
}

/* `waitPid(pid, flags)` (§4.7): `[pid, status]` for a reaped child of the
   table, `[0, 0]` under WNOHANG while none has exited, `[-ECHILD, 0]` for a
   pid the table does not hold or -1 with an empty table, and `[-EINVAL, 0]`
   for a pid below -1 or 0, or a flag other than 1. More than 64 children are
   waited on 64 at a time, 10 ms each, round the table. */
nish_array *nish_wait_pid(int32_t pid, int32_t flags) {
  nish_array *out = nish_alloc_array(sizeof(int32_t), 2);
  int32_t *w = (int32_t *)out->data;
  w[1] = 0;
  if ((pid <= 0 && pid != -1) || (flags & ~1)) {
    w[0] = -22;
    return out;
  }
  int hang = !(flags & 1);
  size_t hit = (size_t)-1;
  if (pid > 0) {
    struct nish_child *c = nish_child_find((DWORD)pid);
    if (!c) {
      w[0] = -10;
      return out;
    }
    if (WaitForSingleObject(c->h, hang ? INFINITE : 0) == WAIT_OBJECT_0) hit = (size_t)(c - nish_children);
  } else if (!nish_child_count) {
    w[0] = -10;
    return out;
  } else {
    for (size_t base = 0;;) {
      HANDLE hs[MAXIMUM_WAIT_OBJECTS];
      size_t m = nish_child_count - base < MAXIMUM_WAIT_OBJECTS ? nish_child_count - base : MAXIMUM_WAIT_OBJECTS;
      for (size_t i = 0; i < m; i++) hs[i] = nish_children[base + i].h;
      DWORD wait = !hang ? 0 : nish_child_count <= MAXIMUM_WAIT_OBJECTS ? INFINITE : 10;
      DWORD r = WaitForMultipleObjects((DWORD)m, hs, FALSE, wait);
      if (r < WAIT_OBJECT_0 + m) {
        hit = base + (r - WAIT_OBJECT_0);
        break;
      }
      if (r != WAIT_TIMEOUT) break;
      base += m;
      if (base >= nish_child_count) {
        if (!hang) break;
        base = 0;
      }
    }
  }
  if (hit == (size_t)-1) {
    w[0] = 0;
    return out;
  }
  DWORD code = 0;
  GetExitCodeProcess(nish_children[hit].h, &code);
  w[0] = (int32_t)nish_children[hit].pid;
  w[1] = nish_win_exit_code(code);
  CloseHandle(nish_children[hit].h);
  nish_children[hit] = nish_children[--nish_child_count];
  return out;
}


/* The terminal builtins, `nish:term` (S3, docs/wp79-windows-target.md §2 and
   §4.5): runtime-term.c's POSIX half in the console API's terms, kept here
   because runtime-os.c is the unit a Windows link pairs with runtime.c. stdin and stdout are the handles
   behind msvcrt's descriptors 0 and 1; `isTerminal(fd)` asks `GetConsoleMode`
   of the handle behind `fd`.
 *
 * Raw mode clears `ENABLE_LINE_INPUT` and `ENABLE_ECHO_INPUT` and sets
 * `ENABLE_VIRTUAL_TERMINAL_INPUT`, so keys arrive as the escape bytes
 * `std/term-io.ts` parses. `ENABLE_PROCESSED_INPUT` stays, as `ISIG` does on
 * POSIX, so Ctrl-C still ends the program. The mode that was there is saved
 * by each `setRawMode(true)` that enters raw mode and put back by
 * `setRawMode(false)`, by an atexit handler, by every panic
 * (`nish_fatal_hook`), and by a console control handler for Ctrl-C, Ctrl-Break
 * and a closed console, which restores and then lets the default handler end
 * the program. There is no Ctrl-Z to catch: a console has no job control.
 *
 * Readiness: a console is ready when a key-down event that carries a
 * character waits; other events (key releases, focus, resizing, the mouse)
 * are read off and dropped, since `ReadFile` waits through them. A pipe is
 * ready when `PeekNamedPipe` counts a byte or reports the writer gone; a pipe
 * cannot be waited on, so a wait on one asks again every millisecond to ten.
 * Anything else, a file or the null device, is always ready. */

static HANDLE nish_term_handle(int fd) {
  intptr_t h = _get_osfhandle(fd);
  return h == -1 || h == -2 ? INVALID_HANDLE_VALUE : (HANDLE)h;
}

static int nish_term_console(HANDLE h) {
  DWORD m;
  return h != INVALID_HANDLE_VALUE && GetConsoleMode(h, &m);
}

/* 1 when a key-down with a character waits on the console `h`, after
   dropping every event before it that is not one; 0 when none does, and a
   negated errno when the console cannot be read. */
static int nish_term_key_waits(HANDLE h) {
  for (;;) {
    INPUT_RECORD r;
    DWORD n = 0;
    if (!PeekConsoleInputW(h, &r, 1, &n)) return -5;
    if (n == 0) return 0;
    if (r.EventType == KEY_EVENT && r.Event.KeyEvent.bKeyDown && r.Event.KeyEvent.uChar.UnicodeChar != 0) return 1;
    if (!ReadConsoleInputW(h, &r, 1, &n)) return -5;
  }
}

/* As `nish_stdin_ready` on POSIX: 1 when stdin is readable within
   `timeout_ms` (negative waits for ever), its end and an error included, 0
   when it is not. */
static int nish_stdin_ready(int32_t timeout_ms) {
  HANDLE h = nish_term_handle(0);
  if (h == INVALID_HANDLE_VALUE) return 1;
  int64_t end = timeout_ms > 0 ? nish_monotonic_nanos() + timeout_ms * 1000000LL : 0;
  int console = nish_term_console(h);
  int pipe = !console && GetFileType(h) == FILE_TYPE_PIPE;
  if (!console && !pipe) return 1;
  for (int naps = 0;; naps++) {
    if (console) {
      int r = nish_term_key_waits(h);
      if (r != 0) return 1;
    } else {
      DWORD avail = 0;
      if (!PeekNamedPipe(h, 0, 0, 0, &avail, 0) || avail > 0) return 1;
    }
    if (timeout_ms == 0) return 0;
    DWORD wait = INFINITE;
    if (timeout_ms > 0) {
      int64_t left = (end - nish_monotonic_nanos()) / 1000000;
      if (left <= 0) return 0;
      wait = (DWORD)left;
    }
    if (console) {
      WaitForSingleObject(h, wait);
    } else {
      DWORD nap = naps < 10 ? 1 : 10;
      Sleep(wait < nap ? wait : nap);
    }
  }
}

/* `readStdin(buf, off, len)`: the count, 0 at the end, -11 when nothing
   waits; a broken pipe is the end of the stream, as on POSIX. */
int32_t nish_read_stdin(nish_array *buf, int64_t off, int64_t len) {
  if (nish_stdin_ready(0) == 0) return -11;
  HANDLE h = nish_term_handle(0);
  if (h == INVALID_HANDLE_VALUE) return -9;
  DWORD got = 0;
  if (ReadFile(h, buf->data + off, (DWORD)(len > 0x7fffffff ? 0x7fffffff : len), &got, 0)) return (int32_t)got;
  DWORD e = GetLastError();
  return e == ERROR_BROKEN_PIPE || e == ERROR_HANDLE_EOF ? 0 : -5;
}

bool nish_wait_stdin(int32_t timeout_ms) { return nish_stdin_ready(timeout_ms) != 0; }

/* `isTerminal(fd)`: a console handle. */
bool nish_is_terminal(int32_t fd) { return nish_term_console(nish_term_handle(fd)); }

/* `terminalSize()`: the window of the console on stdout, or stderr when
   stdout is not one, as `[columns, rows]`; `[-25, 0]` when neither is. */
nish_array *nish_terminal_size(void) {
  nish_array *out = nish_alloc_array(sizeof(int32_t), 2);
  int32_t *w = (int32_t *)out->data;
  CONSOLE_SCREEN_BUFFER_INFO i;
  if (GetConsoleScreenBufferInfo(nish_term_handle(1), &i) || GetConsoleScreenBufferInfo(nish_term_handle(2), &i)) {
    w[0] = i.srWindow.Right - i.srWindow.Left + 1;
    w[1] = i.srWindow.Bottom - i.srWindow.Top + 1;
  } else {
    w[0] = -25;
    w[1] = 0;
  }
  return out;
}

static DWORD nish_term_saved;
static volatile LONG nish_term_raw;
static int nish_term_armed;
/* The restore bytes, and their count once published; -1 once written. The
   control handler runs on a thread of its own, so the count is taken by an
   atomic exchange, as on POSIX. */
static char nish_term_bytes[NISH_TERM_RESTORE_MAX];
static LONG nish_term_out;

static void nish_term_finish(void) {
  LONG n = InterlockedExchange(&nish_term_out, -1);
  if (n > 0) {
    HANDLE o = nish_term_handle(1);
    const char *p = nish_term_bytes;
    while (n > 0) {
      DWORD w = 0;
      if (!WriteFile(o, p, (DWORD)n, &w, 0) || w == 0) break;
      p += w;
      n -= (LONG)w;
    }
  }
  if (InterlockedExchange(&nish_term_raw, 0)) SetConsoleMode(nish_term_handle(0), nish_term_saved);
}

static BOOL WINAPI nish_term_ctrl(DWORD type) {
  (void)type;
  nish_term_finish();
  return FALSE;
}

static void nish_term_arm(void) {
  if (nish_term_armed) return;
  nish_term_armed = 1;
  atexit(nish_term_finish);
  SetConsoleCtrlHandler(nish_term_ctrl, TRUE);
}

/* `setRawMode(on)`: 0, -25 when stdin is not a console, -5 when the console
   refuses the mode. */
int32_t nish_set_raw_mode(bool on) {
  HANDLE h = nish_term_handle(0);
  if (!on) {
    if (InterlockedExchange(&nish_term_raw, 0)) SetConsoleMode(h, nish_term_saved);
    return 0;
  }
  if (nish_term_raw) return 0;
  DWORD m;
  if (h == INVALID_HANDLE_VALUE || !GetConsoleMode(h, &m)) return -25;
  nish_term_saved = m;
  nish_term_arm();
  DWORD raw = (m & ~(DWORD)(ENABLE_LINE_INPUT | ENABLE_ECHO_INPUT)) | ENABLE_PROCESSED_INPUT | ENABLE_VIRTUAL_TERMINAL_INPUT;
  if (!SetConsoleMode(h, raw)) return -5;
  FlushConsoleInputBuffer(h);
  nish_term_raw = 1;
  nish_fatal_hook = nish_term_finish;
  return 0;
}

/* `setTerminalRestore(bytes)`: as on POSIX, -7 past `NISH_TERM_RESTORE_MAX`
   bytes and -25 when stdout is not a console, both storing nothing. */
int32_t nish_set_terminal_restore(const nish_str *bytes) {
  uint64_t n = bytes->len;
  if (n > NISH_TERM_RESTORE_MAX) return -7;
  if (n > 0 && !nish_term_console(nish_term_handle(1))) return -25;
  if (nish_term_out < 0) return 0;
  nish_term_out = 0;
  if (n > 0) {
    nish_term_arm();
    memcpy(nish_term_bytes, bytes->data, n);
    nish_term_out = (LONG)n;
    nish_fatal_hook = nish_term_finish;
  }
  return 0;
}

/* `process.platform` and `process.arch`: Node's spellings for this target. */
static const struct { uint64_t len; char data[6]; } nish_platform_text = { 5, "win32" };
static const struct { uint64_t len; char data[4]; } nish_arch_text = { 3, "x64" };
const nish_str *nish_platform(void) { return (const nish_str *)&nish_platform_text; }
const nish_str *nish_arch(void) { return (const nish_str *)&nish_arch_text; }

/* The cap on what `nishpki_store_read` copies out: 16 MiB, the same as
   `PKI_ROOTS_MAX_FILE_BYTES` for one bundle file (PKI-R10). */
#define NISHPKI_STORE_MAX ((uint64_t)16777216)

/* The certificates of the current user's `ROOT` system store, the one
   Schannel and the browsers trust, for `nish/crypto/pki-roots-host` on
   Windows (WP79 S4, docs/security/crypto-pki.md PKI-R9). Each is written to
   `buf` as a 4-byte big-endian length and then its DER, in the store's order.
   It answers the bytes all of them need and writes only when every record
   fits in `n`, so a first call with `n` 0 sizes the buffer; past
   `NISHPKI_STORE_MAX` it answers -27 (EFBIG) and writes nothing. A store that
   does not open answers the negated errno of its Win32 error. */
int32_t nishpki_store_read(uint8_t *buf, uint64_t n) {
  HCERTSTORE store = CertOpenSystemStoreW((HCRYPTPROV_LEGACY)0, L"ROOT");
  if (store == NULL) return -nish_win_errno(GetLastError());
  uint64_t need = 0;
  PCCERT_CONTEXT c = NULL;
  while ((c = CertEnumCertificatesInStore(store, c)) != NULL) {
    need += 4 + (uint64_t)c->cbCertEncoded;
    if (need > NISHPKI_STORE_MAX) {
      CertFreeCertificateContext(c);
      CertCloseStore(store, 0);
      return -27;
    }
  }
  if (need <= n && buf != NULL) {
    uint64_t at = 0;
    while ((c = CertEnumCertificatesInStore(store, c)) != NULL) {
      uint64_t len = (uint64_t)c->cbCertEncoded;
      if (at + 4 + len > need) {
        CertFreeCertificateContext(c);
        break;
      }
      buf[at] = (uint8_t)(len >> 24);
      buf[at + 1] = (uint8_t)(len >> 16);
      buf[at + 2] = (uint8_t)(len >> 8);
      buf[at + 3] = (uint8_t)len;
      memcpy(buf + at + 4, c->pbCertEncoded, (size_t)len);
      at += 4 + len;
    }
    need = at;
  }
  CertCloseStore(store, 0);
  return (int32_t)need;
}
#else
#if defined(__linux__) && !defined(_GNU_SOURCE)
#define _GNU_SOURCE /* `sched_getaffinity`, `sched_setaffinity` and `CPU_COUNT`, for
                       `nish_cpu_online` and `nish_set_cpu_affinity` */
#endif
#define _POSIX_C_SOURCE 200809L
/* `realpath` is XSI rather than POSIX base, so _POSIX_C_SOURCE alone does not
   declare it (measured on glibc 2.39: undeclared, and clang then infers
   `int`, which is a pointer-truncating bug rather than a compile error before
   C99). Declaring it here by hand would be worse than this line on Darwin,
   where <stdlib.h> gives `realpath` an asm label -- a hand declaration binds
   the LEGACY symbol, for which a NULL second argument is undefined. */
#define _XOPEN_SOURCE 700
#include <dirent.h>
#include <errno.h>
#include <limits.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>
#ifndef __wasi__
/* WASI has no processes, so `spawn.h` and `wait.h` do not exist there. */
#include <poll.h>
#include <signal.h>
#include <spawn.h>
#include <sys/resource.h>
#include <sys/wait.h>
extern char **environ;
#endif
#ifdef __linux__
#include <sched.h>
#endif

#include "nish.h"

/* Darwin's <fcntl.h> declares `O_NOFOLLOW` only at its full C level, and the
   strict level the two macros above select is the one that binds the right
   `realpath`, so the flag is spelled here with Darwin's own value
   (<sys/fcntl.h>: 0x00000100). Linux and WASI declare it at POSIX 2008. */
#if defined(__APPLE__) && !defined(O_NOFOLLOW)
#define O_NOFOLLOW 0x00000100
#endif
/* `O_CLOEXEC` is POSIX 2008 and declared at that level everywhere; the
   fallback is for an older Darwin SDK, with its value from the same header. */
#if defined(__APPLE__) && !defined(O_CLOEXEC)
#define O_CLOEXEC 0x01000000
#endif

/* The same spelling runtime.c uses for its own cold paths: a function that
   reports and exits is never on a path worth optimising for. */
#define NISH_COLD __attribute__((noreturn, cold, noinline))

/* ---- Process and files */
void nish_exit(int32_t code) { exit(code); }

/* The longest string or array a read hands back: 2^31 - 1, the same limit
   runtime.c's `NISH_ARRAY_MAX` puts on a push. Under --number-mode i32
   `length` is an `i32`, so one byte more reads back negative and bounds-check
   elimination trusts it (docs/security/runtime.md, RT-1). */
#define NISH_LENGTH_MAX 2147483647

/* The one read behind every file reader: 0 and the file's bytes in `*out`,
   or a positive errno and a null `*out`.
 *
 * The `S_ISDIR` guard is what makes a **directory** an error (`EISDIR`), which
 * `open(O_RDONLY)` accepts: `lseek` then answers `LONG_MAX` on Linux and the
 * arena is asked for that many bytes, so the program dies with `out of memory`
 * instead of answering an error. Node's `readFileSync` raises `EISDIR` and the
 * stage0 twin (the TypeScript compiler, deleted in R6) turned that into null,
 * so without this the two compilers answered differently for one tree — a
 * package whose `exports` names a directory, which WP21 S2 made reachable
 * (`tests/link/package_dir_target`).
 *
 * The test is `!S_ISDIR` rather than `S_ISREG` on purpose: a directory is the
 * only thing whose `lseek(SEEK_END)` answers `LONG_MAX`, and refusing anything
 * else would answer null where Node answers bytes. `/dev/null` is the case to
 * keep in mind — `readFileSync` there is `""` in Node and in `shim.mjs`, and a
 * narrower guard would have made it `null` here and split the two compilers
 * again for the entry a command line can name. `fstat` on the descriptor
 * rather than `stat` on the path, so the answer is about the file that was
 * opened and not about whatever the name means a moment later.
 *
 * The descriptor is `O_CLOEXEC` (docs/security/runtime.md, RT-12): a child
 * that a `scope()` task spawns while another task reads would otherwise
 * inherit it. A `pread` that a signal interrupts before it moves a byte is
 * retried rather than taken for the end of the file (RT-13). A local disk
 * never interrupts one, but FUSE and NFS can, and stopping there would hand
 * back the bytes so far as the whole file. */
static int32_t nish_read_into(const nish_str *path, nish_str **out) {
  *out = 0;
  int fd = open(nish_cpath(path), O_RDONLY | O_CLOEXEC);
  if (fd < 0) return errno;
  struct stat st;
  int32_t e = fstat(fd, &st) != 0 ? errno : S_ISDIR(st.st_mode) ? EISDIR : 0;
  if (e) {
    close(fd);
    return e;
  }
  off_t len = lseek(fd, 0, SEEK_END);
  /* A file longer than a length can say is refused before anything is
     allocated, as an unreadable one is: `EFBIG` here, which
     `readFileSync` and `readBytesSync` answer as their `Err`.
     The bytes read below are never more than `len`, so a file that grows
     meanwhile cannot pass the limit either. */
  if (len < 0 || len > NISH_LENGTH_MAX) {
    e = len < 0 ? errno : EFBIG;
    close(fd);
    return e;
  }
  nish_str *s = nish_alloc_struct(8 + len + 1);
  uint64_t got = 0;
  ssize_t n;
  while ((n = pread(fd, s->data + got, len - got, got)) != 0) {
    if (n > 0) {
      got += n;
    } else if (errno != EINTR) {
      e = errno;
      close(fd);
      return e;
    }
  }
  close(fd);
  s->len = got;
  s->data[got] = 0;
  *out = s;
  return 0;
}

/* `readBytesSync(path)`: the same read, handed to the language as a `u8[]`
   through `*out` with 0, or a positive errno and a null `*out`, as
   `nish_read_file` answers (WP34 N2 added the bytes read). The
   bytes are not copied a second time: `nish_read_into` has already put them
   in the arena behind their 8-byte length, 8-aligned, so the header points
   `data` there with `len == cap`, and the NUL written after them is simply
   never indexed. Nothing on the way assumes UTF-8, so a zero
   byte and a byte of 0x80 or above come back as they are on disk. A `push`
   onto the result grows it into a fresh block, as it would any full array. */
int32_t nish_read_bytes(const nish_str *path, nish_array **out) {
  nish_str *s;
  *out = 0;
  int32_t e = nish_read_into(path, &s);
  if (e) return e;
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ s->len, s->len, s->data };
  *out = a;
  return 0;
}

/* `readFileSync(path)`: 0 and the file in `*out`, or a positive errno and a
   null `*out`, which the builtin makes its `Result`'s `Err` and never reads:
   `EISDIR` for a directory, `EFBIG` past `NISH_LENGTH_MAX`, else what `open`,
   `fstat`, `lseek` or `pread` answered (`ENOENT` for a path holding a NUL,
   which `nish_cpath` makes ""). A read that fails part way answers its errno,
   never the bytes so far as the whole file. */
int32_t nish_read_file(const nish_str *path, nish_str **out) { return nish_read_into(path, out); }

/* All `n` bytes of `p` to `fd`, answering 0 or the negative errno of the
   write that failed (-EIO for one that wrote nothing). A write cut short is
   finished and `EINTR` retried (RT-13). Every writer below shares it. */
static int32_t nish_put_all(int fd, const char *p, uint64_t n) {
  for (uint64_t done = 0; done < n;) {
    ssize_t k = write(fd, p + done, n - done);
    if (k > 0) done += k;
    else if (k == 0) return -EIO;
    else if (errno != EINTR) return -errno;
  }
  return 0;
}

/* `O_NOFOLLOW` (docs/security/runtime.md, RT-4): a symbolic link as the last
   component of the path is refused, as an unwritable file is, rather than
   followed to whatever file it names. `nish file.ts` writes `file.ll` beside
   its source, so a link planted at that name in a checkout would otherwise
   truncate any file the user can write. A link among the directories on the
   way is still followed.

   `O_CLOEXEC` for the reason the read has it (RT-12), and the bytes go out
   through `nish_put_all`, so a write that fails answers its errno, never
   success over a silently short file. `writeFileSync` and `appendFileSync`
   answer 0 or a positive errno, which the builtin makes its `Result`: what
   `open` or `write` answered (`ENOENT` for a path holding a NUL). */
static int32_t nish_put_file(const nish_str *path, const char *data, uint64_t n, int flags) {
  int fd = open(nish_cpath(path), O_WRONLY | O_CREAT | O_NOFOLLOW | O_CLOEXEC | flags, 0644);
  if (fd < 0) return errno;
  int32_t r = nish_put_all(fd, data, n);
  close(fd);
  return -r;
}
#define NISH_PUT_TRUNCATE O_TRUNC
#define NISH_PUT_APPEND O_APPEND

/* `fileCreate(path)` and its `FileWriter` (WP56): the descriptor of a file
   opened as `nish_put_file` opens one to truncate it, kept open between
   writes, or a negative errno. A write answers 0 or a positive errno, as
   `writeFileSync` does, and `nish_file_close` closes. */
int32_t nish_file_create(const nish_str *path) {
  int fd = open(nish_cpath(path), O_WRONLY | O_CREAT | O_NOFOLLOW | O_CLOEXEC | O_TRUNC, 0644);
  return fd < 0 ? -errno : fd;
}

int32_t nish_file_write(int32_t fd, const char *data, int64_t n) { return -nish_put_all(fd, data, (uint64_t)n); }

/* ---- Replacing and removing files: `renameSync`, `unlinkSync` and
   `writeFileSync(path, bytes)`. Each answers 0
   (or the bytes written) on success and a negative errno otherwise, so a
   program that writes a file beside its target and renames it over the
   target owns its own diagnostic. A path holding a NUL answers -EINVAL before
   any system call, rather than reaching the file its prefix names
   (docs/security/runtime.md, RT-3). */

/* `renameSync(from, to)`: rename(2). On one file system it replaces `to`
   atomically, so a reader sees the old file or the new one and never a part;
   across two it answers -EXDEV and moves nothing, since a copy and a delete
   would not be atomic. A link at `from` is moved as a link, not followed. */
int32_t nish_rename(const nish_str *from, const nish_str *to) {
  const char *f = nish_cpath(from), *t = nish_cpath(to);
  if (f != from->data || t != to->data) return -EINVAL;
  return rename(f, t) == 0 ? 0 : -errno;
}

/* `unlinkSync(path)`: unlink(2). A directory is refused with whatever the
   kernel answers (-EISDIR on Linux, -EPERM elsewhere) and is never handed to
   rmdir. A link is removed, not the file it names. */
int32_t nish_unlink(const nish_str *path) {
  const char *p = nish_cpath(path);
  if (p != path->data) return -EINVAL;
  return unlink(p) == 0 ? 0 : -errno;
}

/* `writeFileSync(path, bytes)`: every element of a `u8[]` to the file,
   opened as `writeFileSync` opens it (`O_NOFOLLOW`, `O_CLOEXEC`, `O_TRUNC`,
   0644 before the umask) and written through `nish_put_all`, a short write
   finished and `EINTR` retried. It answers the length written or the negative
   errno of the `open` or `write` that failed (-EIO for a write that wrote
   nothing); a failed write leaves the file truncated to what got out. */
int32_t nish_write_file_bytes(const nish_str *path, const nish_array *bytes) {
  const char *p = nish_cpath(path);
  if (p != path->data) return -EINVAL;
  if (bytes->len > NISH_LENGTH_MAX) return -EFBIG;
  int fd = open(p, O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW | O_CLOEXEC, 0644);
  if (fd < 0) return -errno;
  int32_t r = nish_put_all(fd, bytes->data, bytes->len);
  /* A write NFS or a quota refuses can surface only at `close`, and the file
     is then short: an answer of the full length would let the caller rename
     it over the one it replaces. */
  if (close(fd) != 0 && r == 0 && errno != EINTR) r = -errno;
  return r < 0 ? r : (int32_t)bytes->len;
}

/* ---- Streaming reads (WP44, docs/wp44-streaming-files.md): `fileOpen`,
   `fileReadAt`, `fileSize` and `fileClose`. A program reads a regular file a
   window at a time into a `u8[]` it owns, so nothing here allocates and the
   arena follows the window, not the file. Every failure is a negated errno in
   Linux's numbering whatever the platform, through `nish_fs_err`, so Darwin's
   and WASI's numbers (WASI's `ENOENT` is 44) come out as Linux's and the Node
   shim, which maps `err.code` by the same names, answers the same bytes. */

/* The errno set of docs/wp44-streaming-files.md §3, by name; any other code,
   WASI's `ENOTCAPABLE` among them (§9 Q7), is -5, as the shim collapses it. */
static int32_t nish_fs_err(int e) {
  switch (e) {
  case ENOENT: return -2;
  case ENXIO: return -6;
  case EBADF: return -9;
  case EACCES: return -13;
  case ENOTDIR: return -20;
  case EISDIR: return -21;
  case EINVAL: return -22;
  case ENFILE: return -23;
  case EMFILE: return -24;
  case ESPIPE: return -29;
  case ENAMETOOLONG: return -36;
  case ELOOP: return -40;
  default: return -5;
  }
}

/* `fileOpen(path)`: a descriptor for a regular file, or the errno. A path
   holding a NUL, or none at all, answers -2, as a missing file does, before
   any system call (RT-3): `nish_cpath` gives the first as "", and WASI would
   resolve "" to the preopened directory rather than refuse it. `O_CLOEXEC`
   keeps the descriptor out of a spawned child (RT-12); `O_NONBLOCK` only stops
   a FIFO with no writer from hanging the open, and changes nothing for the
   regular file that is all this hands out: a directory is closed again and
   answers -21, anything else -22 (§9 Q6). `fstat` on the descriptor, so the
   answer is about the file opened. */
int32_t nish_file_open(const nish_str *path) {
  const char *p = nish_cpath(path);
  if (p != path->data || path->len == 0) return -2;
  int fd = open(p, O_RDONLY | O_CLOEXEC | O_NONBLOCK);
  if (fd < 0) return nish_fs_err(errno);
  struct stat st;
  int32_t r = fstat(fd, &st) != 0 ? nish_fs_err(errno) : S_ISREG(st.st_mode) ? 0 : S_ISDIR(st.st_mode) ? -21 : -22;
  if (r == 0) return fd;
  close(fd);
  return r;
}

/* `fileReadAt(fd, buf, off, len, pos)`: `pread` into `buf[off, off + len)`,
   which the compiled call has range-checked as `netRead`'s. A `pos` below 0 or
   a `pos + len` past 2^63 - 1 is -22 before the kernel is asked, as Linux
   would answer the second and Node could not be trusted to answer the first;
   `len` 0 is 0. A negative `fd` is -9 (`EBADF`) here and in the two calls
   below, before the kernel is asked: WASI's descriptor is unsigned, so -1
   would reach the host as 2^32 - 1, which uvwasi answers -22. An `EINTR` before a byte moves is retried (RT-13), and the
   count may still be short of `len` before the end. */
int32_t nish_file_read_at(int32_t fd, nish_array *buf, int64_t off, int64_t len, int64_t pos) {
  if (pos < 0 || len > INT64_MAX - pos) return -22;
  if (len == 0) return 0;
  if (fd < 0) return -9;
  ssize_t n;
  while ((n = pread(fd, buf->data + off, (size_t)len, (off_t)pos)) < 0 && errno == EINTR) {
  }
  return n < 0 ? nish_fs_err(errno) : (int32_t)n;
}

/* `fileSize(fd)`: `fstat`'s size now, which a later read may find changed. */
int64_t nish_file_size(int32_t fd) {
  if (fd < 0) return -9;
  struct stat st;
  return fstat(fd, &st) == 0 ? (int64_t)st.st_size : nish_fs_err(errno);
}

#if !defined(__wasi__) && !defined(__wasm__)
/* Weak, so that runtime.c, runtime-text.c and runtime-os.c still link as a set
   of their own: runtime-host.c defines it, and is linked wherever `signalFd()`
   can have made the pipe this hook watches for. */
extern void nish_signal_fd_closing(int32_t fd) __attribute__((weak));
#endif

/* `fileClose(fd)`: never retried on `EINTR`, because Linux has released the
   number by then and a retry could close a descriptor opened since. */
int32_t nish_file_close(int32_t fd) {
  if (fd < 0) return -9;
#if !defined(__wasi__) && !defined(__wasm__)
  /* The signal pipe's number is about to be free for reuse (NURING-49). */
  if (nish_signal_fd_closing) nish_signal_fd_closing(fd);
#endif
  return close(fd) == 0 ? 0 : nish_fs_err(errno);
}

/* ---- Files and directories with an explicit mode (docs/security/runtime.md,
   RT-24 to RT-26): `writeFileSync(path, data, mode)`, `createFileSync` and
   `mkdirSyncMode`. Each answers a value and never exits, as the writers just
   above do. A mode outside 0..0777 is -EINVAL before any system call: the
   setuid, setgid and sticky bits are refused, not applied, so the mode asked
   for is the mode the file has. WASI
   has no file modes to apply, so there each answers -ENOSYS and creates
   nothing rather than a file whose mode was not set. */

/* The two file writers' shared body: `open(p, O_WRONLY | O_CREAT |
   O_NOFOLLOW | O_CLOEXEC | flags, mode)`, then `fchmod(fd, mode)` before a
   byte is written, so the file is exactly `mode` whatever the umask and
   whatever mode a file already there had: no reader that opens it while it is
   written finds it wider (RT-24). Then the data through `nish_put_all` and a
   checked `close`, as `nish_write_file_bytes` does. The open truncates
   before the `fchmod`, so a file there that this process may write but does
   not own is emptied and then answers -EPERM. When `flags` holds `O_EXCL`,
   any failure after the create unlinks the file this call made, so a lock
   whose write failed does not stay taken. */
static int32_t nish_put_file_mode(const nish_str *path, const nish_str *data, int flags, int32_t mode) {
  const char *p = nish_cpath(path);
  if (p != path->data || mode < 0 || mode > 0777) return -EINVAL;
  if (data->len > NISH_LENGTH_MAX) return -EFBIG;
#ifdef __wasi__
  (void)flags;
  return -ENOSYS;
#else
  int fd = open(p, O_WRONLY | O_CREAT | O_NOFOLLOW | O_CLOEXEC | flags, (mode_t)mode);
  if (fd < 0) return -errno;
  int32_t r = fchmod(fd, (mode_t)mode) == 0 ? 0 : -errno;
  if (r == 0) r = nish_put_all(fd, data->data, data->len);
  if (close(fd) != 0 && r == 0 && errno != EINTR) r = -errno;
  if (r < 0 && (flags & O_EXCL)) unlink(p);
  return r < 0 ? r : (int32_t)data->len;
#endif
}

/* `writeFileSync(path, data, mode)`: the text form with the mode given. A link at the path is refused (-ELOOP on
   Linux) and the file it names is untouched (RT-25). */
int32_t nish_write_file_mode(const nish_str *path, const nish_str *data, int32_t mode) {
  return nish_put_file_mode(path, data, O_TRUNC, mode);
}

/* `createFileSync(path, data, mode)`: `O_EXCL`, so the path is
   created by this call or the call answers -EEXIST, a link there included,
   dangling or not. Of N processes racing for one path exactly one wins, which
   is what a lock file needs; a winner whose write then fails removes the file
   and answers the error. */
int32_t nish_create_file_exclusive(const nish_str *path, const nish_str *data, int32_t mode) {
  return nish_put_file_mode(path, data, O_EXCL, mode);
}

/* `mkdirSyncMode(path, mode)`: mkdir(2) with `mode`, one directory, not
   recursive. A path already there is -EEXIST and its mode is left as it was.
   The kernel applies the umask, so the directory is `mode & ~umask`: 0700 is
   exact under any umask that leaves the owner's bits (RT-26). */
int32_t nish_mkdir_mode(const nish_str *path, int32_t mode) {
  const char *p = nish_cpath(path);
  if (p != path->data || mode < 0 || mode > 0777) return -EINVAL;
#ifdef __wasi__
  return -ENOSYS;
#else
  return mkdir(p, (mode_t)mode) == 0 ? 0 : -errno;
#endif
}

/* `writeBytes(bytes, off, len)` (nish:io): the bytes `[off, off + len)` of a
   `u8[]` on stdout, through `nish_put_all`, so a short write is finished and `EINTR` retried. The
   emitter has range-checked `off` and `len` against `bytes->len`
   (`emitNetCall`). It answers `len`, every byte out, or the negative errno of
   the write that failed (`-EIO` for one that wrote nothing), and never exits:
   how much of a failed call reached the descriptor is not said. A pipe whose
   reader has gone raises SIGPIPE, as it does for `write`. */
int32_t nish_write_bytes(const nish_array *bytes, int64_t off, int64_t len) {
  /* An empty array's data may be NULL, and NULL + 0 is undefined. */
  if (len == 0) return 0;
  int32_t r = nish_put_all(1, bytes->data + off, (uint64_t)len);
  return r < 0 ? r : (int32_t)len;
}

/* ---- Directories and subprocesses (WP14 D4): what a driver needs to create
   its own output directory and shell out for `--link`. Both answer a value
   instead of exiting, as `nish_read_file` does — there are no
   exceptions, so the caller owns the diagnostic — and so does the `stat`
   beside them (WP14 §7a), which is what tells `-o <dir>` from `-o <file>`.
   Contracts: nish.h. */

/* `isDirectorySync(path)` (WP14 §7a): the one question a driver asks of a path
   it was handed — is there a directory here? A missing path, a plain file and
   a parent it cannot search are the same false, because they are the same
   answer to that question. */
_Bool nish_is_dir(const nish_str *path) {
  struct stat st;
  return stat(nish_cpath(path), &st) == 0 && S_ISDIR(st.st_mode);
}

/* One directory, not recursive. The retry is the `stat` above rather than
   `errno == EEXIST` so that a plain file at the path answers false, which is
   what the promise "a directory is there afterwards" means. */
_Bool nish_mkdir(const nish_str *path) { return nish_mkdir_status(path) == 0; }

/* `mkdirSync(path)`'s `Result` (#2981): `nish_mkdir`'s promise with the reason kept. 0
   when a directory is there afterwards, else the errno of the
   `mkdir` that failed, positive (a plain file at the path is EEXIST). The
   errno is read before the `stat`, which may set its own. */
int32_t nish_mkdir_status(const nish_str *path) {
  if (mkdir(nish_cpath(path), 0777) == 0) return 0;
  int32_t e = errno;
  return nish_is_dir(path) ? 0 : e;
}

#ifdef __linux__
/* Set by `nish_sandbox` (runtime-sandbox.c) when the program has an exec
   allowlist (SBX-1); null otherwise, so a spawn outside `--sandbox` is the
   one `posix_spawnp` call it always was. */
int32_t (*nish_spawn_sandboxed)(const char *file, const int *dup, int base, int n, const void *actions, char **argv);
#endif

/* `posix_spawnp` is one libc call where fork/execvp/waitpid would be three,
   it searches PATH, and glibc reports a failed exec through its return
   value rather than through a child that has already run.

   `out` and `err` are paths for the child's stdout and stderr, or NULL to let
   it inherit this process's; `dup`, when not NULL, is `n` descriptors the
   child takes as `base`, `base + 1`, ...: its stdin, stdout and stderr for
   `spawnPiped`'s pipes, and 3 onward for `spawnWithFds`. Every spawn builtin
   starts its child here, so the argv vector and the redirects are written once; it is `static`, so a program
   that spawns nothing loses it to `--gc-sections`. The answer is the child's
   pid, or a negative errno: -EINVAL for an empty argv or an argument holding a
   NUL, and `posix_spawnp`'s own error otherwise (-ENOENT for a command that is
   not on PATH, on glibc). Under `--sandbox` with an exec allowlist the child
   execs the checked file through `/proc/self/fd/N`, not the name in `argv[0]`,
   and that is the one exec its subtree gets. */
static int32_t nish_spawn_start(const nish_array *argv, const nish_str *out, const nish_str *err, const int *dup,
                                int base, int n) {
#ifdef __wasi__
  (void)argv;
  (void)out;
  (void)err;
  (void)dup;
  (void)base;
  (void)n;
  return -ENOSYS;
#else
  if (!argv->len) return -EINVAL; /* argv[0] would read past an empty array */
  nish_str **s = (nish_str **)argv->data;
  /* NULL-terminated, borrowing each string's bytes; the arena owns it, so no
     path out of here has anything to free. */
  char **v = nish_alloc_struct((argv->len + 1) * sizeof *v);
  uint64_t i = 0;
  /* An argument holding a NUL is refused rather than cut short at it, which
     would run a different command line from the one the program built: it is
     the one whose C string is not its own bytes. */
  for (; i < argv->len; i++) {
    v[i] = (char *)nish_cpath(s[i]);
    if (v[i] != s[i]->data) return -EINVAL;
  }
  v[i] = 0;
  /* One list of file actions whether or not a stream is redirected: an empty
     list is the same spawn as none, and one path through is less code than
     creating the list only when a stream needs it. */
  posix_spawn_file_actions_t fa;
  int failed = posix_spawn_file_actions_init(&fa);
  if (failed) return -failed;
  /* A `dup2` action that could not be recorded would start the child on this
     process's own stream in its place, so it fails the spawn. */
  for (int k = 0; dup && k < n && !failed; k++) failed = posix_spawn_file_actions_adddup2(&fa, dup[k], base + k);
  if (failed) {
    posix_spawn_file_actions_destroy(&fa);
    return -failed;
  }
  const nish_str *to[2] = { out, err };
  for (int k = 0; k < 2; k++) {
    /* The child opens the file, not this process: a redirect that this process
       performed would have to be undone afterwards, and a failed open would
       leave its own stdout pointing at the file. */
    if (to[k]) posix_spawn_file_actions_addopen(&fa, k + 1, nish_cpath(to[k]), O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW, 0644);
  }
  pid_t pid;
#ifdef __linux__
  /* The sandbox starts the child itself: it executes the file checked, and
     nothing after. It is told which descriptors the actions read and write,
     and keeps every one of its own off those numbers. */
  if (nish_spawn_sandboxed) {
    int32_t started = nish_spawn_sandboxed(v[0], dup, base, n, &fa, v);
    posix_spawn_file_actions_destroy(&fa);
    return started;
  }
#endif
  failed = posix_spawnp(&pid, v[0], &fa, 0, v, environ);
  posix_spawn_file_actions_destroy(&fa);
  return failed ? -failed : (int32_t)pid;
#endif
}

#ifndef __wasi__
/* A wait status in spawnSync's convention: the exit code, or 128 plus the
   signal that ended the child, as a shell reports it. */
static int32_t nish_exit_code(int status) {
  return WIFSIGNALED(status) ? 128 + WTERMSIG(status) : WEXITSTATUS(status);
}
#endif

/* The two blocking builtins: start, then wait for that one child. A failed
   start is -1, the answer they have always given. */
static int32_t nish_spawn_impl(const nish_array *argv, const nish_str *out, const nish_str *err) {
  int32_t pid = nish_spawn_start(argv, out, err, 0, 0, 0);
  if (pid < 0) return -1;
#ifdef __wasi__
  return -1;
#else
  int status;
  if (waitpid(pid, &status, 0) < 0) return -1;
  return nish_exit_code(status);
#endif
}

int32_t nish_spawn(const nish_array *argv) { return nish_spawn_impl(argv, 0, 0); }

/* `spawnSyncTo(argv, stdoutPath, stderrPath)`: the same run with a stream sent
   to a file, which is what comparing a program's output against a golden needs
   — `nish_spawn` answers a status and the output is gone. An **empty** path
   leaves that stream inherited, so one call can capture stdout and let stderr
   through to the terminal. Each file is created or truncated at 0644 and a
   symbolic link at its name is refused, as `writeFileSync` does; the child
   then fails to start, and the answer is -1.

   Two streams must not name one path: each would be opened separately, with
   its own offset, and the two would overwrite each other rather than
   interleave. Capturing them apart and concatenating is the way to merge. */
int32_t nish_spawn_to(const nish_array *argv, const nish_str *out, const nish_str *err) {
  return nish_spawn_impl(argv, out->len ? out : 0, err->len ? err : 0);
}

/* `spawn(argv)`: the child's pid, or a negative errno, without waiting. The
   child is this process's until a `waitPid` reaps it; one never reaped stays
   a zombie until the program exits, as it would in C. */
int32_t nish_spawn_child(const nish_array *argv) { return nish_spawn_start(argv, 0, 0, 0, 0, 0); }

/* The most descriptors `spawnWithFds` hands on in one call. */
#define NISH_SPAWN_FDS 64

/* `spawnWithFds(argv, fds)`: `spawn`, with the child holding `fds[i]` as
   descriptor `3 + i`, close-on-exec cleared there, and its pid or a negative
   errno back. More than NISH_SPAWN_FDS descriptors, or a negative one, is
   -EINVAL before anything is opened or started. Each source is first
   duplicated, close-on-exec, to a scratch descriptor at or above `3 + n`, and
   the child's `dup2` actions read only the scratch ones: a source that is
   already its own target (`fds[0] == 3`) is then a `dup2` between two
   different descriptors, which clears close-on-exec on every libc where a
   `dup2` onto itself leaves it set, and a source that is an earlier entry's
   target (`fds = [4, 3]`) is not overwritten before it is read. A source that
   is not open is the `F_DUPFD_CLOEXEC`'s -EBADF. The scratch descriptors are
   closed on every path out, so this process holds what it held before; every
   descriptor of its own stays as it was, so the child also inherits whatever
   this process holds without close-on-exec, which nothing the runtime opens
   is (docs/security/runtime.md, RT-17, and RT-40 for what this call hands
   on). The child shares each descriptor's open file: its offset and its
   status flags, `O_NONBLOCK` among them. */
int32_t nish_spawn_with_fds(const nish_array *argv, const nish_array *fds) {
#ifdef __wasi__
  (void)argv;
  (void)fds;
  return -ENOSYS;
#else
  const int32_t *src = (const int32_t *)fds->data;
  int n = (int)fds->len;
  if (fds->len > NISH_SPAWN_FDS) return -EINVAL;
  for (int k = 0; k < n; k++)
    if (src[k] < 0) return -EINVAL;
  int scratch[NISH_SPAWN_FDS];
  int32_t rc = 0;
  int made = 0;
  for (; made < n; made++) {
    scratch[made] = fcntl(src[made], F_DUPFD_CLOEXEC, 3 + n);
    if (scratch[made] < 0) {
      rc = -errno;
      break;
    }
  }
  if (!rc) rc = nish_spawn_start(argv, 0, 0, scratch, 3, n);
  while (made-- > 0) close(scratch[made]);
  return rc;
#endif
}

#define NISH_PIPED_CAP (16u << 20)
#ifndef __wasi__
static int nish_pipe(int *p) {
#ifdef __linux__
  if (pipe2(p, O_CLOEXEC)) return -1;
#else
  if (pipe(p)) return -1;
#endif
  for (int k = 0; k < 2; k++) {
#ifdef __linux__
    if (p[k] > 2) continue;
#endif
    int moved = fcntl(p[k], F_DUPFD_CLOEXEC, 3);
    close(p[k]);
    p[k] = moved;
    if (moved < 0) return -1;
  }
  return 0;
}

#endif

/* `spawnPiped(argv, stdin, stdout, stderr)`: run the child as `nish_spawn`
   does, with `stdin`'s bytes on its standard input and its standard output
   and error appended to `stdout` and `stderr`, and answer its status. -1 is
   `nish_spawn`'s failure (an empty argv, a NUL, a child that cannot start or
   be waited for, a pipe or `poll` that fails), and -2 is a stream that passed
   NISH_PIPED_CAP bytes: the child is killed with SIGKILL and reaped, and the
   array holds the first NISH_PIPED_CAP bytes of that stream.

   The three pipes are close-on-exec, so no other child this process starts
   inherits an end, and each end is moved off descriptors 0 to 2, where a
   `dup2` onto itself would leave close-on-exec set and the child without
   that stream. Darwin has no `pipe2`, so there an end is close-on-exec only
   once `F_DUPFD_CLOEXEC` has moved it: a child another thread starts in
   that window inherits it (docs/security/runtime.md, RT-30).

   One `poll` loop over non-blocking ends writes stdin and reads both outputs
   as each is ready, so a child that fills its stdout before it reads all its
   stdin, or the reverse, cannot deadlock against this process. A child that
   exits, or closes its stdin, before reading everything ends the writing
   with EPIPE rather than SIGPIPE: the signal is blocked on this thread once
   the child has started, the one a write raised is taken off the pending
   set, and the mask is put back before the answer (docs/security/runtime.md,
   RT-29). Ignoring it instead would be process-wide, and every child
   started meanwhile, this one included, would inherit SIGPIPE ignored and
   never die of a reader that has gone.

   The bytes are written from the caller's array as they stand, and nothing
   copies them: the only copies are the kernel's pipe buffer and the child.
   The length is read once, so `stdout` being the same array as `stdin`
   appends to it without feeding the output back in, and the pointer at each
   write, because that array moves when it grows and its stdin bytes stay
   its first `n`. */
/* `spawnPipedWithin(argv, stdin, stdout, stderr, timeoutMs)`: the same run,
   killed when `timeout_ms` milliseconds have passed since it started, and a
   negative `timeout_ms` is no deadline, as `pollWait`'s is. The answers are
   `spawnPiped`'s, plus -3 for a run the deadline ended: the child is killed
   with SIGKILL and reaped, and the arrays keep the bytes read before the kill.

   The deadline is CLOCK_MONOTONIC's, so a wall clock set back cannot stretch
   it. Each `poll` waits the milliseconds left, rounded up, and an EINTR goes
   round the loop to recompute them. A child that closes both outputs and then
   hangs leaves the loop with no stream to wait on, so with a deadline the
   final wait is a `WNOHANG` poll with a backoff of 1 ms doubling to 64 ms, up
   to the deadline. Only the child's pid is killed, never a group: a grandchild
   that holds a pipe open keeps the loop waiting until the deadline, and is not
   killed with the child (docs/security/runtime.md, RT-49). */
int32_t nish_spawn_piped_within(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err,
                                int32_t timeout_ms) {
#ifdef __wasi__
  (void)argv;
  (void)in;
  (void)out;
  (void)err;
  (void)timeout_ms;
  return -1;
#else
  int timed = timeout_ms >= 0;
  int64_t deadline = timed ? nish_monotonic_nanos() + (int64_t)timeout_ms * 1000000 : 0;
  uint64_t n = in->len, sent = 0, got[3] = { 0, 0, 0 };
  int p[6] = { -1, -1, -1, -1, -1, -1 };
  int32_t rc = -1;
  if (nish_pipe(p) || nish_pipe(p + 2) || nish_pipe(p + 4)) goto done;
  int child[3] = { p[0], p[3], p[5] };
  int32_t pid = nish_spawn_start(argv, 0, 0, child, 0, 3);
  /* The child holds its ends now; this process keeps only its own. */
  for (int k = 0; k < 3; k++) {
    close(child[k]);
    p[k ? 2 * k + 1 : 0] = -1;
  }
  if (pid < 0) goto done;
  sigset_t pipe_sig, mask, pending;
  sigemptyset(&pipe_sig);
  sigaddset(&pipe_sig, SIGPIPE);
  pthread_sigmask(SIG_BLOCK, &pipe_sig, &mask);
  sigpending(&pending);
  int queued = sigismember(&pending, SIGPIPE);
  struct pollfd f[3] = { { p[1], POLLOUT, 0 }, { p[2], POLLIN, 0 }, { p[4], POLLIN, 0 } };
  p[1] = p[2] = p[4] = -1;
  /* A blocking end could stall the loop on one stream while the child fills
     another, so an end that stays blocking fails the run: the loop is skipped
     and the child killed. */
  rc = 0;
  for (int k = 0; k < 3; k++)
    if (fcntl(f[k].fd, F_SETFL, O_NONBLOCK) < 0) rc = -1;
  if (!n) {
    close(f[0].fd);
    f[0].fd = -1;
  }
  nish_array *to[3] = { 0, out, err };
  while (!rc && (f[0].fd >= 0 || f[1].fd >= 0 || f[2].fd >= 0)) {
    int wait = -1;
    if (timed) {
      int64_t left = deadline - nish_monotonic_nanos();
      if (left <= 0) {
        rc = -3;
        break;
      }
      wait = (int)((left + 999999) / 1000000);
    }
    if (poll(f, 3, wait) < 0) {
      if (errno != EINTR) rc = -1;
      continue;
    }
    if (f[0].revents) {
      ssize_t k = write(f[0].fd, in->data + sent, n - sent);
      if (k > 0) sent += k;
      if (sent == n || (k < 0 && errno != EINTR && errno != EAGAIN)) {
        close(f[0].fd);
        f[0].fd = -1;
      }
    }
    for (int s = 1; s < 3 && !rc; s++) {
      if (!f[s].revents) continue;
      nish_array *a = to[s];
      /* Grown as `push` grows it, so the array keeps the shape every other
         array has, and an ASan build tracks the block the same way. */
      if (a->len == a->cap) nish_array_grow(a, 1);
      /* One byte past the cap at most, which is how a stream that ends at
         exactly the cap is told from one that goes on. */
      uint64_t room = a->cap - a->len, left = NISH_PIPED_CAP + 1 - got[s];
      ssize_t k = read(f[s].fd, a->data + a->len, room < left ? room : left);
      if (k > 0) {
        a->len += k;
        got[s] += k;
        if (got[s] > NISH_PIPED_CAP) {
          a->len--;
          rc = -2;
        }
      } else if (!k || (errno != EINTR && errno != EAGAIN)) {
        close(f[s].fd);
        f[s].fd = -1;
      }
    }
  }
  sigpending(&pending);
  if (!queued && sigismember(&pending, SIGPIPE)) {
    int sig;
    sigwait(&pipe_sig, &sig);
  }
  pthread_sigmask(SIG_SETMASK, &mask, 0);
  if (rc) kill(pid, SIGKILL);
  for (int k = 0; k < 3; k++)
    if (f[k].fd >= 0) close(f[k].fd);
  int status = 0, reaped = 0;
  for (long nap = 1000000; timed && !rc && !reaped;) {
    pid_t w = waitpid(pid, &status, WNOHANG);
    if (w == pid) {
      reaped = 1;
    } else if (w < 0 && errno != EINTR) {
      rc = -1;
    } else {
      int64_t left = deadline - nish_monotonic_nanos();
      if (left <= 0) {
        rc = -3;
        kill(pid, SIGKILL);
      } else {
        struct timespec ts = { 0, left < nap ? (long)left : nap };
        nanosleep(&ts, 0);
        if (nap < 64000000) nap *= 2;
      }
    }
  }
  while (!reaped && waitpid(pid, &status, 0) < 0) {
    if (errno != EINTR) {
      rc = -1;
      break;
    }
  }
  if (!rc) rc = nish_exit_code(status);
done:
  for (int k = 0; k < 6; k++)
    if (p[k] >= 0) close(p[k]);
  return rc;
#endif
}

/* `spawnPiped` is `spawnPipedWithin` with no deadline. */
int32_t nish_spawn_piped(const nish_array *argv, const nish_array *in, nish_array *out, nish_array *err) {
  return nish_spawn_piped_within(argv, in, out, err, -1);
}

/* `kill(pid, sig)`: 0, or a negative errno. Only the four signals a program
   asks a child to stop or report with are sent -- 0 (is it there), SIGINT,
   SIGKILL and SIGTERM, whose numbers are the same on Linux and Darwin -- and
   any other is -EINVAL, so the number a program writes means the same signal
   on every host. A pid of 0 or below is -EINVAL too: `kill(2)` reads those as
   a process group or every process the user owns, which is not one process.
   A positive pid may be any process of this uid, not only a child: the same
   reach `kill(1)` has (docs/security/runtime.md, RT-19). */
int32_t nish_kill(int32_t pid, int32_t sig) {
#ifdef __wasi__
  (void)pid;
  (void)sig;
  return -ENOSYS;
#else
  if (pid <= 0 || !(sig == 0 || sig == SIGINT || sig == SIGKILL || sig == SIGTERM)) return -EINVAL;
  return kill(pid, sig) == 0 ? 0 : -errno;
#endif
}

/* `waitPid(pid, flags)`: `[pid, status]`, a fresh two-element `i32[]`. `pid`
   is a child's or -1 for any child; flag 1 is WNOHANG, and any other bit, like
   a pid of 0 or below -1 (a process group), is -EINVAL. The status is
   spawnSync's: the exit code, or 128 plus the signal. `[0, 0]` is a WNOHANG
   wait with a child left and none exited, and a failure is `[-errno, 0]`:
   -ECHILD with no child to wait for, -EINTR when a signal interrupted it. */
nish_array *nish_wait_pid(int32_t pid, int32_t flags) {
  nish_array *out = nish_alloc_array(sizeof(int32_t), 2);
  int32_t *w = (int32_t *)out->data;
  w[1] = 0;
#ifdef __wasi__
  (void)pid;
  (void)flags;
  w[0] = -ENOSYS;
#else
  if ((pid <= 0 && pid != -1) || (flags & ~1)) {
    w[0] = -EINVAL;
    return out;
  }
  int status = 0;
  pid_t got = waitpid(pid, &status, flags ? WNOHANG : 0);
  w[0] = got < 0 ? -errno : (int32_t)got;
  if (got > 0) w[1] = nish_exit_code(status);
#endif
  return out;
}

#ifdef __linux__
/* Reads up to `cap - 1` bytes of a small file into `buf`, terminated; 0 bytes
 * when it cannot be opened. `path` is relative to the directory `dir`
 * (`AT_FDCWD` for an absolute one). */
static void nish_read_small(int dir, const char *path, char *buf, size_t cap) {
  ssize_t got = -1;
  int fd = openat(dir, path, O_RDONLY | O_CLOEXEC);
  if (fd >= 0) {
    got = read(fd, buf, cap - 1);
    close(fd);
  }
  buf[got > 0 ? got : 0] = 0;
}

/* The cgroup v2 CPU quota of this process and of every cgroup above it, as a
 * whole number of CPUs rounded up, and `n` when it is lower or there is none.
 * A container limited to 1.5 CPUs on a 64-core host is what this is for: its
 * affinity mask still names all 64, and 63 workers time-sliced into a budget
 * of 1.5 cores is the slowest way there is to run a loop. `cpu.max` reads
 * `<quota> <period>`, or `max <period>` when there is no limit, which the
 * digit test leaves out. The path is the `0::` line of /proc/self/cgroup under
 * /sys/fs/cgroup, where a v2-only system and a container mount the hierarchy;
 * a v1 system has no `cpu.max` there and keeps `n`.
 *
 * A path with a `.` or `..` component, or that starts with an empty one,
 * keeps `n` too (docs/security/runtime.md, RT-64). The kernel writes
 * `0::/../x` when the process's cgroup is outside the reader's cgroup
 * namespace, and that path joined under /sys/fs/cgroup named a `cpu.max`
 * outside the mount, which then set the count; `0:://x` would leave an
 * absolute path, which `openat` takes as it stands. Each `cpu.max` is opened
 * relative to /sys/fs/cgroup, so no path the guard lets through names a file
 * outside it. */
static int64_t nish_cgroup_cpus(int64_t n) {
  char text[512];
  char path[512];
  nish_read_small(AT_FDCWD, "/proc/self/cgroup", text, sizeof text);
  char *at = strstr(text, "0::/");
  if (!at || (at != text && at[-1] != '\n')) return n;
  at += 4;
  size_t len = strcspn(at, "\n");
  if (len > sizeof path - 9 || at[0] == '/') return n;
  for (size_t i = 0; i < len; i++) {
    if (at[i] == '.' && (i == 0 || at[i - 1] == '/')) {
      size_t end = i + 1 + (i + 1 < len && at[i + 1] == '.');
      if (end == len || at[end] == '/') return n;
    }
  }
  memcpy(path, at, len);
  int root = open("/sys/fs/cgroup", O_PATH | O_DIRECTORY | O_CLOEXEC);
  if (root < 0) return n;
  for (;;) {
    /* `path` is the cgroup's `len` bytes with no leading `/`, so the root's
       own file is `cpu.max` rather than `/cpu.max`. */
    memcpy(path + len, "/cpu.max", 9);
    nish_read_small(root, len ? path : path + 1, text, sizeof text);
    if (text[0] >= '1' && text[0] <= '9') {
      char *rest;
      int64_t quota = strtoll(text, &rest, 10);
      int64_t period = strtoll(rest, 0, 10);
      if (period > 0) {
        int64_t cpus = quota / period + (quota % period != 0);
        if (cpus < n) n = cpus;
      }
    }
    /* Up one level, by dropping the last component, until the root is read. */
    if (!len) break;
    while (len && path[len - 1] != '/') len--;
    if (len) len--;
  }
  close(root);
  return n;
}
#endif

#ifdef __APPLE__
/* <sys/sysctl.h> does not compile at the strict feature level this file
   selects, so the one function is declared by hand, as Darwin's libc has it. */
int sysctlbyname(const char *, void *, size_t *, void *, size_t);
#endif

/* The CPUs this program may use: the smallest of the CPUs online, the ones
   this thread may run on (`taskset`, a container's cpuset), the cgroup quota,
   and `NISH_NUM_THREADS` when it is a positive number. The variable can lower
   the count and never raise it, so it caps a program's threads (a CI job
   sharing its machine, a benchmark pinned to one core) without ever putting
   more of them on the machine than it has. At least 1, and 1 on WASI.

   It lives here rather than in runtime-parallel.c because two builtins read
   it: `availableParallelism`, in every build, and `nish_cpu_count`, which
   divides regions by it under `--threads` and answers 1 without, as a
   sequential build divides nothing. Uncached: runtime-parallel.c caches its
   own answer, and a program asking how many workers to start asks once. */
int64_t nish_cpu_online(void) {
#ifdef __wasi__
  return 1;
#else
#ifdef __APPLE__
  /* `_SC_NPROCESSORS_ONLN` is hidden on Darwin at this file's feature level. */
  int got = 0;
  size_t size = sizeof got;
  if (sysctlbyname("hw.activecpu", &got, &size, 0, 0) != 0) got = 0;
#else
  long got = sysconf(_SC_NPROCESSORS_ONLN);
#endif
  int64_t n = got > 0 ? (int64_t)got : 1;
#ifdef __linux__
  cpu_set_t set;
  if (sched_getaffinity(0, sizeof set, &set) == 0) {
    int mine = CPU_COUNT(&set);
    if (mine > 0 && mine < n) n = mine;
  }
  n = nish_cgroup_cpus(n);
#endif
  const char *env = getenv("NISH_NUM_THREADS");
  if (env) {
    char *end;
    long long want = strtoll(env, &end, 10);
    if (end != env && *end == 0 && want > 0 && want < n) n = (int64_t)want;
  }
  return n;
#endif
}

/* `totalMemory()`: bytes of physical memory, or -1 when the host does not say.
   The machine's, not a cgroup's limit: what a container may use is a policy
   the program reads elsewhere. */
int64_t nish_total_memory(void) {
#if defined(__APPLE__)
  uint64_t bytes = 0;
  size_t size = sizeof bytes;
  return sysctlbyname("hw.memsize", &bytes, &size, 0, 0) == 0 ? (int64_t)bytes : -1;
#elif defined(__linux__)
  long pages = sysconf(_SC_PHYS_PAGES);
  long page = sysconf(_SC_PAGESIZE);
  return pages > 0 && page > 0 ? (int64_t)pages * page : -1;
#else
  return -1;
#endif
}

/* `setNice(n)`: this process's nice value set to `n`, 0 or a negative errno.
   Lower-only, even as root: `n` takes 0..19 (-EINVAL outside it, with no system
   call), and a value below the current one is -EACCES (Linux, Darwin) without
   a `setpriority` call, so the priority never rises. Linux keeps the value per
   thread, so it is the calling thread's and every thread started after it. */
int32_t nish_set_nice(int32_t n) {
#ifdef __wasi__
  (void)n;
  return -ENOSYS;
#else
  if (n < 0 || n > 19) return -EINVAL;
  errno = 0;
  int current = getpriority(PRIO_PROCESS, 0);
  if (current == -1 && errno != 0) return -errno;
  if (n < current) return -EACCES;
  return setpriority(PRIO_PROCESS, 0, n) == 0 ? 0 : -errno;
#endif
}

/* `setIdlePriority()`: this process moved to `SCHED_IDLE`, which runs it only
   when nothing else wants the CPU. Linux alone has the policy; elsewhere the
   answer is -EOPNOTSUPP's Linux number, -95, as runtime-net.c answers it. An
   unprivileged process cannot leave the policy again. Like the nice value, the
   policy is the calling thread's. */
int32_t nish_set_idle_priority(void) {
#if defined(__linux__)
  struct sched_param param = {0};
  return sched_setscheduler(0, SCHED_IDLE, &param) == 0 ? 0 : -errno;
#elif defined(__wasi__)
  return -ENOSYS;
#else
  return -95;
#endif
}

/* `setCpuAffinity(cpu)`: this process pinned to CPU `cpu` alone, 0 or a
   negative errno. Narrow-only: `cpu` must be in the mask the process already
   has (`sched_getaffinity`), so a pin never escapes an operator's `taskset` or
   cpuset; a CPU outside it, a negative one, or one past `CPU_SETSIZE` is
   -EINVAL with no `sched_setaffinity` call. Linux alone has the call; Darwin
   answers -95 as `setIdlePriority` does, WASI -ENOSYS. Like the nice value,
   the mask is the calling thread's and every thread started after it. */
int32_t nish_set_cpu_affinity(int32_t cpu) {
#if defined(__linux__)
  /* The mask as words: the set to pin is the word holding `cpu` with only its
     bit, the words below it zero, and the kernel zero-fills a shorter mask.
     `sched_getaffinity` fails only on a bad pid or size, neither of which
     this call can pass, so its failure shares the range check's answer. */
  unsigned long m[CPU_SETSIZE / (8 * sizeof(unsigned long))];
  uint32_t w = (uint32_t)cpu / (8 * sizeof m[0]);
  unsigned long bit = 1UL << ((uint32_t)cpu % (8 * sizeof m[0]));
  if ((uint32_t)cpu >= CPU_SETSIZE || sched_getaffinity(0, sizeof m, (cpu_set_t *)m) != 0 ||
      !(m[w] & bit))
    return -EINVAL;
  for (uint32_t i = 0; i < w; i++) m[i] = 0;
  m[w] = bit;
  return sched_setaffinity(0, (w + 1) * sizeof m[0], (cpu_set_t *)m) == 0 ? 0 : -errno;
#elif defined(__wasi__)
  (void)cpu;
  return -ENOSYS;
#else
  (void)cpu;
  return -95;
#endif
}

/* `readdirSync(path)`: the listing a driver needs to discover its own inputs.

   **Sorted by bytes**, which `readdir(3)` and Node are not, for two reasons
   that both belong to this language rather than to taste: there is no `sort`,
   so every caller of an unsorted listing would have to write one, and an order
   that is the file system's is an order that differs between two machines
   running the same suite. `.` and `..` are dropped, as Node drops them; every
   other dotfile is kept.

   NULL when the directory cannot be read — the language's `string[] | null` —
   so a missing directory is a diagnostic the caller writes and not an exit. An
   empty directory is an empty array, which is a different answer. */
nish_array *nish_readdir(const nish_str *path) {
  nish_array *a;
  nish_readdir_list(path, &a);
  return a;
}

/* `readdirSync(path)`'s `Result` (#2981): the listing `nish_readdir` answers, into `*out`,
   with 0, or NULL there and the errno of the `opendir` that failed. */
int32_t nish_readdir_list(const nish_str *path, nish_array **out) {
  *out = 0;
#ifdef __wasi__
  /* The WASI form of this is a different contract, not a port of this one:
     `fd_readdir` lists a preopened directory rather than a path, and the wasi
     profile has no check in the default run. ENOSYS until it has both. */
  (void)path;
  return ENOSYS;
#else
  DIR *d = opendir(nish_cpath(path));
  if (!d) return errno;
  nish_array *a = nish_alloc_struct(sizeof *a);
  *a = (nish_array){ 0, 0, 0 };
  const struct dirent *e;
  while ((e = readdir(d))) {
    const char *n = e->d_name;
    if (n[0] == '.' && (!n[1] || (n[1] == '.' && !n[2]))) continue;
    if (a->len == a->cap) nish_array_grow(a, sizeof(nish_str *));
    ((nish_str **)a->data)[a->len++] = nish_str_new(n, strlen(n));
  }
  closedir(d);
  /* Heapsort over pointers, in place. It was an insertion sort, on the theory
     that a directory is short, but whoever fills the directory decides that:
     100,000 names took 2.5 billion compares and 12.5 s, where this takes 3.0
     million and 0.07 s (docs/security/runtime.md, RT-5). It needs no scratch
     memory, and unlike `qsort` costs no comparator symbol or unwind entry. */
  nish_str **v = (nish_str **)a->data;
  /* Each pass sifts one name down the max-heap `v[0, end)`: first every
     parent from the middle up, which builds the heap, then the name the
     largest is swapped out for, which shrinks the heap by one. */
  uint64_t i = a->len / 2, end = a->len;
  while (end > 1) {
    nish_str *s;
    if (i) {
      s = v[--i];
    } else {
      s = v[--end];
      v[end] = v[0];
    }
    uint64_t j = i, c;
    while ((c = 2 * j + 1) < end) {
      if (c + 1 < end && strcmp(v[c]->data, v[c + 1]->data) < 0) c++;
      if (strcmp(s->data, v[c]->data) >= 0) break;
      v[j] = v[c];
      j = c;
    }
    v[j] = s;
  }
  *out = a;
  return 0;
#endif
}

/* `monotonicNanos()`: `CLOCK_MONOTONIC` in nanoseconds, which is what timing a
   run needs. Not the wall clock: a wall clock corrected mid-run can go
   backwards and make an elapsed time negative. Only the difference between two
   reads means anything — the origin is arbitrary and is not comparable across
   processes or machines — and an i64 of nanoseconds is 292 years of it. */
static int64_t nish_clock_nanos(clockid_t clock) {
  struct timespec ts;
  clock_gettime(clock, &ts);
  return (int64_t)ts.tv_sec * 1000000000 + ts.tv_nsec;
}
int64_t nish_monotonic_nanos(void) { return nish_clock_nanos(CLOCK_MONOTONIC); }

/* `wallClockNanos()`: `CLOCK_REALTIME`, nanoseconds since the Unix epoch, for
   dating an event. It steps when the system time is set, so a duration is
   `monotonicNanos`'s to measure. */
int64_t nish_wall_clock_nanos(void) { return nish_clock_nanos(CLOCK_REALTIME); }

/* A C string copied into the arena, or NULL for NULL: the shape of every
   answer libc hands back by pointer, `getenv`'s here. */
static nish_str *nish_str_or_null(const char *v) { return v ? nish_str_new(v, strlen(v)) : 0; }

/* ---- The environment (WP19 R1): `getenv(name)`, the one environment read the
   language has. A driver needs it to honour `CC` the way `scripts/build.sh`
   does before it spawns that script, which is the whole reason it exists.

   The bytes are copied into the arena rather than handed back where libc put
   them: `getenv` answers a pointer into `environ`, and a later `setenv` in the
   same process may move or overwrite that block, so a string the program is
   still holding would change under it. Copying makes it an ordinary arena
   string with the lifetime every other one has. NULL for an unset variable,
   which is the language's `string | null`. Contract: nish.h. */
nish_str *nish_getenv(const nish_str *name) {
  return nish_str_or_null(getenv(nish_cpath(name)));
}

/* ---- Symlinks (WP19 §5a item 4): `realpathSync(path)`, the one path
   resolution the language has. A compiler that finds `scripts/build.sh` and
   `std/` relative to its own `argv[0]` cannot do it through a symlink without
   this: `ln -s /opt/nish/bin/nish /usr/local/bin/nish` is the ordinary way a
   binary reaches `$PATH`, and npm links every command the same way, so the
   directory `argv[0]` names is the link's rather than the package's.

   A PATH_MAX buffer rather than `realpath(p, NULL)`, which is the shorter
   spelling and the wrong one here. Allocating the result is POSIX 2008, and
   on Darwin it is the `__DARWIN_EXTSN` variant that implements it -- the
   legacy symbol of the same name leaves a NULL second argument undefined. A
   caller-supplied buffer is defined for both, so it is the spelling that
   cannot depend on which variant a given feature-macro level binds.

   The result is copied into the arena, for the reason `nish_getenv` copies:
   what the arena owns has the lifetime every other string in the program has,
   and the stack buffer is gone at the return. NULL when the path does not
   resolve -- a path that does not exist included -- which is the language's
   `string | null` rather than an error, because the caller is asking whether
   it resolves. Contract: nish.h.

   A wasi-libc from before 2024, which is what Ubuntu and Debian package,
   neither declares nor defines `realpath`, so there every path is one that
   does not resolve and the answer is NULL. WebAssembly/wasi-libc#463 declared
   it and #473 defined it a month later, with no wasi-sdk release between, and
   #463 also gave `<dirent.h>` its `DT_SOCK`, which the old headers spell only
   for upstream musl. So a missing `DT_SOCK` is the test: it names the libc
   without the function, and wasi-sdk 22 and later keep the real `realpath`.
   It is a preprocessor test rather than a declaration of our own because the
   old libc.a has no definition to link. */
nish_str *nish_realpath(const nish_str *path) {
  nish_str *s;
  nish_realpath_into(path, &s);
  return s;
}

/* `realpathSync(path)`'s `Result` (#2981): the resolved path into `*out`, with 0, or NULL
   there and the errno of the `realpath` that failed (ENOSYS on the old
   wasi-libc above, which has none). */
int32_t nish_realpath_into(const nish_str *path, nish_str **out) {
  *out = 0;
#if defined(__wasi__) && !defined(DT_SOCK)
  (void)path;
  return ENOSYS;
#else
  char buf[PATH_MAX];
  const char *r = realpath(nish_cpath(path), buf);
  if (!r) return errno;
  *out = nish_str_new(r, strlen(r));
  return 0;
#endif
}

/* ---- What machine this is (WP14 §7a): `process.platform` and `process.arch`,
   the two halves `--target host` composes a triple from. Both are settled when
   this file is compiled — a cross build compiles the runtime for the target,
   so the answer is the target's — which is why each is a string in constant
   data handed back by address: no allocation and no load, and `readnone` on
   the declaration (src/codegen/runtime.ts) is a fact rather than a hope. The
   spellings are Node's, so a program reads the same answer from this runtime
   and from `runtime/shim.mjs`; anything neither branch names is "unknown",
   which is what `--target host` then refuses. Contracts: nish.h.

   The static object is spelled with a sized array because a flexible array
   member cannot be initialised, and handed out as an `nish_str *`: the two
   layouts are the same bytes, and nothing anywhere writes through either
   pointer, so there is no aliasing question to answer. */
#define NISH_TEXT(name, s) \
  static const struct { uint64_t len; char data[sizeof s]; } name = { sizeof s - 1, s }

#if defined(__APPLE__)
NISH_TEXT(nish_platform_text, "darwin");
#elif defined(__ANDROID__)
/* Node's own answer there; __linux__ is defined too, so this arm is first. */
NISH_TEXT(nish_platform_text, "android");
#elif defined(__linux__)
NISH_TEXT(nish_platform_text, "linux");
#else
NISH_TEXT(nish_platform_text, "unknown");
#endif

#if defined(__x86_64__)
NISH_TEXT(nish_arch_text, "x64");
#elif defined(__aarch64__)
NISH_TEXT(nish_arch_text, "arm64");
#else
NISH_TEXT(nish_arch_text, "unknown");
#endif

const nish_str *nish_platform(void) { return (const nish_str *)&nish_platform_text; }
const nish_str *nish_arch(void) { return (const nish_str *)&nish_arch_text; }
#endif /* _WIN32 */

/* `writeFileSync` and `appendFileSync` of a string and, WP56, of a
   `nish:string` builder, whose bytes go out of its own block: no string of
   them is built first. Each answers what the platform's `nish_put_file` above
   does, 0 or a positive errno. */
int32_t nish_write_file(const nish_str *path, const nish_str *data) {
  return nish_put_file(path, data->data, data->len, NISH_PUT_TRUNCATE);
}
int32_t nish_append_file(const nish_str *path, const nish_str *data) {
  return nish_put_file(path, data->data, data->len, NISH_PUT_APPEND);
}
int32_t nish_write_file_builder(const nish_str *path, const nish_builder *text) {
  return nish_put_file(path, text->data, text->length, NISH_PUT_TRUNCATE);
}
int32_t nish_append_file_builder(const nish_str *path, const nish_builder *text) {
  return nish_put_file(path, text->data, text->length, NISH_PUT_APPEND);
}
int32_t nish_file_write_builder(int32_t fd, const nish_builder *text) {
  return nish_file_write(fd, text->data, text->length);
}
