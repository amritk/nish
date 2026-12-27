/* Constants whose value depends on whether plain char is signed, in a header
   that uses char nowhere else (WP99 S2). */
enum mark { MARK_TOP = '\377', MARK_NEXT, MARK_NARROW = (char)200, MARK_COPY = MARK_TOP };
#define MARK_BYTE '\200'
