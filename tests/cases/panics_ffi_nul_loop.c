/* Driver for panics_ffi_nul_loop: the clean loops in this process, then each
   loop that meets a NUL in a child whose stderr is this process's stdout, so
   the panic message and the exit status land in the .out file. */
#include <stdint.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int64_t clean(void);
int64_t noPass(void);
int64_t keptNul(void);
int64_t movedNul(void);
int64_t linesNul(void);
int64_t nestedNul(void);
int64_t twiceNul(void);

static void expectPanic(const char *name, int64_t (*run)(void)) {
  fflush(stdout);
  pid_t pid = fork();
  if (pid == 0) {
    dup2(1, 2);
    printf("%s returned %lld\n", name, (long long)run());
    fflush(stdout);
    _exit(0);
  }
  int status = 0;
  waitpid(pid, &status, 0);
  printf("%s exit %d\n", name, WIFEXITED(status) ? WEXITSTATUS(status) : -1);
}

int main(void) {
  printf("%lld\n", (long long)clean());
  printf("%lld\n", (long long)noPass());
  expectPanic("keptNul", keptNul);
  expectPanic("movedNul", movedNul);
  expectPanic("linesNul", linesNul);
  expectPanic("nestedNul", nestedNul);
  expectPanic("twiceNul", twiceNul);
  return 0;
}
