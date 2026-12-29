/* Driver for panics_ffi_union_tag: a read whose tag names a member in this
   process, and one whose tag names none in a child whose stderr is this
   process's stdout, so the panic message and the exit status land in the .out
   file. */
#include <stdint.h>
#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>

struct event {
  int type;
  union {
    int a;
    unsigned char b;
  } data;
};

int32_t present(struct event *e);
int32_t absent(struct event *e);

static void expectPanic(const char *name, int32_t (*run)(struct event *), struct event *e) {
  fflush(stdout);
  pid_t pid = fork();
  if (pid == 0) {
    dup2(1, 2);
    printf("%s returned %d\n", name, run(e));
    fflush(stdout);
    _exit(0);
  }
  int status = 0;
  waitpid(pid, &status, 0);
  printf("%s exit %d\n", name, WIFEXITED(status) ? WEXITSTATUS(status) : -1);
}

int main(void) {
  struct event known = {1, {7}};
  struct event unknown = {3, {7}};
  printf("%d\n", present(&known));
  expectPanic("absent", absent, &unknown);
  return 0;
}
