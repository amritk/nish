/* WP79 S3: whether a path's DACL is the owner-only one §4.2 of
   docs/wp79-windows-target.md gives a mode with its group and other bits
   clear. `dacl.exe <path>` exits 0 when the DACL is protected (it inherits
   nothing from the parent) and holds exactly one entry, an allow for the user
   this process runs as; otherwise a status that names the first fact that
   failed. `dacl.exe --open <path>` exits 0 when the DACL is the opposite: not
   protected, as a file written without a mode inherits its parent's.
   `dacl.exe --reparse <path>` exits 0 when the path is itself a reparse
   point (a link `mklink` made), so the harness can tell a link that was
   made from a `mklink` that answered 0 and made none, as Wine's does. The
   tests/nish/windows-spawn.ts harness runs it on the files it writes, and is
   judged by its exit status. */
#include <windows.h>
#include <aclapi.h>
#include <stdio.h>

int wmain(int argc, wchar_t **argv) {
  if (argc == 3 && wcscmp(argv[1], L"--reparse") == 0) {
    DWORD a = GetFileAttributesW(argv[2]);
    return a != INVALID_FILE_ATTRIBUTES && (a & FILE_ATTRIBUTE_REPARSE_POINT) ? 0 : 10;
  }
  int inherits = argc == 3 && wcscmp(argv[1], L"--open") == 0;
  if (argc != 2 && !inherits) return 2;
  const wchar_t *path = argv[argc - 1];
  PACL dacl = 0;
  PSECURITY_DESCRIPTOR sd = 0;
  if (GetNamedSecurityInfoW(path, SE_FILE_OBJECT, DACL_SECURITY_INFORMATION, 0, 0, &dacl, 0, &sd) != ERROR_SUCCESS) return 3;
  SECURITY_DESCRIPTOR_CONTROL control = 0;
  DWORD revision = 0;
  if (!GetSecurityDescriptorControl(sd, &control, &revision)) return 4;
  int protectedDacl = (control & SE_DACL_PROTECTED) != 0;
  if (inherits) return protectedDacl ? 5 : 0;
  if (!protectedDacl) return 5;
  if (!dacl || dacl->AceCount != 1) return 6;
  ACCESS_ALLOWED_ACE *ace = 0;
  if (!GetAce(dacl, 0, (void **)&ace) || ace->Header.AceType != ACCESS_ALLOWED_ACE_TYPE) return 7;
  HANDLE tok;
  if (!OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &tok)) return 8;
  union { TOKEN_USER u; char b[sizeof(TOKEN_USER) + SECURITY_MAX_SID_SIZE]; } tu;
  DWORD got = 0;
  BOOL ok = GetTokenInformation(tok, TokenUser, &tu, sizeof tu, &got);
  CloseHandle(tok);
  if (!ok) return 8;
  if (!EqualSid((PSID)&ace->SidStart, tu.u.User.Sid)) return 9;
  LocalFree(sd);
  return 0;
}
