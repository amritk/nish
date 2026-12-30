/* Under `#pragma pack` the Microsoft rule places bitfields as no marker says, so each has its place. */
struct bits { unsigned char a : 3; unsigned b : 7; unsigned c : 25; };
#pragma pack(push, 1)
struct packed_bits { unsigned char tag; unsigned a : 5; unsigned short b : 13; };
#pragma pack(pop)
/* No bitfield, so the rule of the marker is the same everywhere. */
struct __attribute__((packed)) plain { unsigned char tag; double d; };
enum mode { MODE_OFF, MODE_ON };
struct enum_bits { enum mode m : 2; };
int windows_use(struct bits *, struct packed_bits *, struct plain *, struct enum_bits *);
/* The bitfield comes first, and decides for the struct however plain the last member is. */
struct bits_first { unsigned a : 3; int b; };
int windows_more(struct bits_first *);
