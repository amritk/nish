/* The same as count.cpp, in a source the page compiles. */
static volatile int count;

__attribute__((constructor)) static void begin(void) { count = count + 1; }

int counted(void) { return count; }
