// WP99 S25: a C array global is bound as its address, `CAddress`.
typedef int address_row[4];
typedef volatile int address_live[4];
typedef struct { int a; } address_point;
typedef struct { volatile int a; } address_port;
typedef struct { address_port ports[2]; } address_bank;
typedef struct { address_bank bank; } address_board;
typedef struct { int a; struct { volatile int b; }; } address_joined;
typedef struct { struct { address_bank c; } named; } address_wrapped;
typedef struct { union { int a; float b; }; address_port *port; } address_plain;

extern const char address_version[];
extern unsigned char address_bytes[8];
extern int address_ints[4];
extern address_row address_named;
extern address_row address_rows[3];
extern int address_grid[3][4];
extern address_point address_points[2];
// Nothing in it is `volatile` by value: only what `port` points at is.
extern address_plain address_plains[2];
extern const char *address_names[2];
extern void (*address_hooks[3])(int);

// Not bound: `readCBytes` may merge or drop a read that C must see happen.
extern volatile int address_volatile[3];
extern address_live address_volatile_named;
extern int *volatile address_volatile_pointers[4];
extern void (*volatile address_volatile_hooks[3])(int);
extern address_port address_ports[2];
// The `volatile` field sits in an array field, two structs down, or in a
// struct the header gives no name.
extern address_bank address_banks[2];
extern address_board address_boards[2];
extern address_joined address_joins[2];
extern address_wrapped address_wraps[2];

// Not an array: C's own pointer variable, whose pointee has no Nish type.
extern int (*address_pointer)[4];
