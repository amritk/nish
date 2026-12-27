// A library with a constructor, which counts itself. The count is volatile, or
// the compiler works the constructor out and leaves nothing to run.
static volatile int count;

struct Counter {
    Counter() { count = count + 1; }
    ~Counter() { count = count - 1; }
};

static Counter counter;

extern "C" int counted() { return count; }
