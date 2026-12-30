// WP99 S6: what only a tagged member says. The one plain `char` and the one
// pointer to `struct only_node` outside a call are both payloads, so the note on
// `char` and the choice of `CPtr` for the node have nothing else to go by.
#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))
struct only_node;
struct only_node *only_node_new(void);
void only_node_use(struct only_node *node);
enum only_kind { ONLY_NODE, ONLY_CHAR };
struct only_event {
  enum only_kind type;
  union {
    struct only_node *node NISH_TAG(type, ONLY_NODE);
    char letter NISH_TAG(type, ONLY_CHAR);
  } data;
};
int only_event_go(struct only_event *event);
// Another tool's annotation, whose text runs over a line.
int only_noted(void) __attribute__((annotate("one line\nand the next")));
