/* One call a page has not, picked by a --link-define, or none of them. */
#include <poll.h>
#include <stdio.h>
#include <sys/socket.h>
#include <unistd.h>

int somewhere_else(void);
int setjmp(long *);

#ifdef ASKS_HOST
__attribute__((import_module("page"), import_name("ask"))) int ask(void);
#endif

/* Reached by nothing, so it refuses no page: not even beside a `printf` that is
   reached, whose stream keeps `close` in the page. */
int unreached(void) { return fopen("/save", "r") != NULL; }

int reach(void) {
#if defined(OPENS_FILE)
    return fopen("/save", "r") != NULL;
#elif defined(READS_INPUT)
    char byte;
    return (int)read(0, &byte, 1);
#elif defined(USES_NETWORK)
    char byte;
    return (int)recv(3, &byte, 1, 0);
#elif defined(POLLS)
    struct pollfd one = {0, POLLIN, 0};
    return poll(&one, 1, 0);
#elif defined(UNDEFINED)
    return somewhere_else();
#elif defined(JUMPS)
    static long back[64];
    return setjmp(back);
#elif defined(ASKS_HOST)
    return ask();
#elif defined(PRINTS)
    return printf("printed");
#else
    return 7;
#endif
}
