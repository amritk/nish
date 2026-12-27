/* Reaches the heap, the console, and libc.a's formatting and parsing. */
#include <stdio.h>
#include <stdlib.h>

int report(int n) {
    char *text = malloc(100);
    if (!text) return -1;
    snprintf(text, 100, "%d", n);
    printf("the answer is %s\n", text);
    int next = atoi(text) + 1;
    free(text);
    return next;
}
