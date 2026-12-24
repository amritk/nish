/* Driver for panics_ffi_read_c_bytes_count: the counts that answer in this
   process, the negative one in a child whose stderr is this process's stdout,
   so the panic message and the exit status land in the .out file. */
#include <stdint.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

int32_t counted(int32_t n);
int32_t guarded(int32_t n);
int32_t literal(void);
int32_t run(void);

static uint8_t bytes[4] = {1, 2, 3, 4};

void *bytesPtr(void) {
  return bytes;
}

static void expectPanic(const char *name, int32_t (*f)(int32_t), int32_t n) {
  fflush(stdout);
  pid_t pid = fork();
  if (pid == 0) {
    dup2(1, 2);
    printf("%s returned %d\n", name, f(n));
    fflush(stdout);
    _exit(0);
  }
  int status = 0;
  waitpid(pid, &status, 0);
  printf("%s exit %d\n", name, WIFEXITED(status) ? WEXITSTATUS(status) : -1);
}

int main(void) {
  printf("%d %d %d %d %d %d\n", counted(0), counted(4), guarded(3), guarded(-1), literal(), run());
  expectPanic("counted(-1)", counted, -1);
  expectPanic("counted(INT32_MIN)", counted, INT32_MIN);
  return 0;
}
