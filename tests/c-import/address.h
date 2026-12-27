// WP99 S25: a C array global is bound as its address, `CAddress`.
#include "nested/chain.h"
typedef int address_row[4];
typedef volatile int address_live[4];
typedef address_live address_live_alias;
typedef volatile int address_live_int;
typedef struct { int a; } address_point;
typedef struct { volatile int a; } address_port;
typedef struct { address_port ports[2]; } address_bank;
typedef struct { address_bank bank; } address_board;
typedef struct { int a; struct { volatile int b; }; } address_joined;
typedef struct { struct { address_bank c; } named; } address_wrapped;
typedef struct {
  union { int a; float b; };
  address_port *port;
  struct { volatile int c; } *unnamed;
  void (*hook)(int);
} address_plain;
typedef address_port address_port_row[2];
typedef address_port_row address_port_alias;
typedef struct { address_port_row rows[3]; } address_rack;
// A result is by value too: c-import does not tell it from a field.
typedef struct { struct { volatile int e; } (*give)(int); } address_giver;

extern const char address_version[];
extern unsigned char address_bytes[8];
extern int address_ints[4];
extern address_row address_named;
extern address_row address_rows[3];
extern int address_grid[3][4];
extern address_point address_points[2];
// Nothing in it is `volatile` by value: only what `port` and `unnamed` point at is.
extern address_plain address_plains[2];
// 2^32 paths lead to the innermost struct, so each struct is asked once.
extern struct chain32 address_chains[2];
extern const char *address_names[2];
extern void (*address_hooks[3])(int);

// Not bound: `readCBytes` may merge or drop a read that C must see happen.
extern volatile int address_volatile[3];
extern address_live address_volatile_named;
extern address_live_alias address_volatile_aliased;
// clang resolves no typedef under an array.
extern address_live address_volatile_rows[2];
extern address_live_int address_volatile_ints[2];
extern int *volatile address_volatile_pointers[4];
extern void (*volatile address_volatile_hooks[3])(int);
extern address_port address_ports[2];
// The `volatile` field sits in an array field, two structs down, or in a
// struct the header gives no name.
extern address_bank address_banks[2];
extern address_board address_boards[2];
extern address_joined address_joins[2];
extern address_wrapped address_wraps[2];
// The element is a typedef of an array of them, here or in a field.
extern address_port_row address_port_rows[3];
extern address_port_alias address_port_aliases[3];
extern address_rack address_racks[2];
extern address_giver address_givers[2];
// clang spells both structs `address_twin`, so either may be the one meant.
typedef struct { volatile int a; } address_twin;
struct address_twin { address_twin member[2]; };
extern struct address_twin address_twins[2];
struct address_twin2 { int a; };
typedef struct { volatile int a; } address_twin2;
extern address_twin2 address_twins2[2];
typedef struct { int a; } address_twin3;
struct address_twin3 { volatile int a; struct address_inner { volatile int b; } inner; };
extern struct address_twin3 address_twins3[2];
extern struct address_inner address_inners[2];
struct address_twin4 { volatile int a; };
typedef struct { int a; } address_twin4;
extern struct address_twin4 address_twins4[2];

// A class may not take the name of the type an array is declared as.
struct CAddress { int a; };
int address_reserved(struct CAddress *p);

// Not an array: C's own pointer variable, whose pointee has no Nish type.
extern int (*address_pointer)[4];
