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

int32_t readTagged(int32_t tag);
int32_t writeOne(int32_t a);

void event_fill(struct event *e, int32_t tag) {
  e->type = tag;
  e->data.a = 7;
}

int32_t event_sum(const struct event *e) { return e->type * 100 + e->data.a; }

int main(void) {
  printf("%d\n", readTagged(1));
  printf("%d\n", writeOne(5));
  fflush(stdout);
  pid_t pid = fork();
  if (pid == 0) {
    dup2(1, 2);
    printf("readTagged returned %d\n", readTagged(3));
    fflush(stdout);
    _exit(0);
  }
  int status = 0;
  waitpid(pid, &status, 0);
  printf("readTagged exit %d\n", WIFEXITED(status) ? WEXITSTATUS(status) : -1);
  return 0;
}
