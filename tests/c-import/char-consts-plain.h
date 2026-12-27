/* Character constants that read the same whichever sign plain char has
   (WP99 S2), so the module says nothing about it. */
enum key { KEY_A = 'A', KEY_NEXT, KEY_PAIR = 'ab', KEY_FIXED = (unsigned char)200, KEY_SIZE = sizeof(char) };
#define KEY_ESC '\033'
