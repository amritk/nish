/* malloc and its kin in a page, with a heap of 1 MiB (--c-heap 1). */
#include <errno.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define EXPECT(what) \
    if (!(what)) return __LINE__

size_t malloc_usable_size(void *);

/* Allocates, prints and frees `rounds` times. Nothing is kept, so a heap that
   lost a block would run out long before 20,000 rounds end: -1. */
int heap_churn(int rounds) {
    for (int i = 0; i < rounds; i++) {
        char *a = malloc((size_t)(i % 3000) + 1);
        char *b = calloc(7, (size_t)(i % 90) + 1);
        if (!a || !b) return -1;
        a = realloc(a, (size_t)(i % 5000) + 1);
        if (!a) return -1;
        printf("round %d of %d: %.2f\n", i, rounds, (double)i / rounds);
        free(a);
        free(b);
    }
    return rounds;
}

/* How many blocks of `bytes` the heap has, with every one given back. */
int heap_spend(int bytes) {
    void **last = NULL;
    int count = 0;
    for (;;) {
        void **block = malloc((size_t)bytes);
        if (!block) break;
        *block = last;
        last = block;
        count++;
    }
    if (errno != ENOMEM) return -1;
    while (last) {
        void **before = *last;
        free(last);
        last = before;
    }
    return count;
}

int heap_check(void) {
    enum { BLOCKS = 200 };
    static unsigned char *blocks[BLOCKS];
    static size_t sizes[BLOCKS];
    unsigned seed = 1;
    for (int step = 0; step < 20000; step++) {
        seed = seed * 1103515245u + 12345u;
        int i = (int)(seed >> 8) % BLOCKS;
        size_t bytes = seed >> 16 & 2047;
        unsigned char *old = blocks[i];
        for (size_t at = 0; at < sizes[i]; at++) EXPECT(old[at] == (unsigned char)i);
        if (step % 3 == 0) {
            free(old);
            blocks[i] = NULL;
            sizes[i] = 0;
            continue;
        }
        unsigned char *now = realloc(old, bytes + 1);
        EXPECT(now != NULL);
        EXPECT((uintptr_t)now % 16 == 0);
        EXPECT(malloc_usable_size(now) >= bytes + 1);
        size_t kept = sizes[i] < bytes + 1 ? sizes[i] : bytes + 1;
        for (size_t at = 0; at < kept; at++) EXPECT(now[at] == (unsigned char)i);
        memset(now, i, bytes + 1);
        blocks[i] = now;
        sizes[i] = bytes + 1;
    }
    for (int i = 0; i < BLOCKS; i++) free(blocks[i]);

    /* All of it is one free block again: 1 MiB less the header holds one. */
    void *most = malloc((1u << 20) - 64);
    EXPECT(most != NULL);
    free(most);

    unsigned char *zeroed = calloc(1000, 3);
    EXPECT(zeroed != NULL);
    for (int i = 0; i < 3000; i++) EXPECT(zeroed[i] == 0);
    free(zeroed);
    /* Volatile, or the compiler takes a block it never uses for granted. */
    void *volatile none = calloc(SIZE_MAX / 2, 4);
    EXPECT(none == NULL);
    /* 2 bytes, once the product has wrapped. */
    none = calloc(0x80000001u, 2);
    EXPECT(none == NULL);
    none = malloc(SIZE_MAX);
    EXPECT(none == NULL);
    none = malloc(SIZE_MAX - 8);
    EXPECT(none == NULL);

    char *kept = strdup("kept");
    EXPECT(kept != NULL);
    EXPECT(realloc(kept, 2u << 20) == NULL);
    EXPECT(strcmp(kept, "kept") == 0);
    free(kept);
    free(NULL);

    for (size_t align = 4; align <= 65536; align *= 2) {
        void *at = NULL;
        EXPECT(posix_memalign(&at, align, 100) == 0);
        EXPECT((uintptr_t)at % align == 0);
        memset(at, 1, 100);
        void *again = aligned_alloc(align, align);
        EXPECT((uintptr_t)again % align == 0 && again != NULL);
        free(at);
        free(again);
    }
    void *at = NULL;
    EXPECT(posix_memalign(&at, 24, 100) == EINVAL);
    most = malloc((1u << 20) - 64);
    EXPECT(most != NULL);
    free(most);
    return 0;
}
