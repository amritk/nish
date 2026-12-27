// A string enum is stored as its member's ordinal already, so `enumOrdinal`
// reads it back with no instruction and never touches the text.
enum Role {
  Admin = "admin",
  Guest = "guest",
  Nobody = "",
}

const ordinal = (role: Role): i32 => enumOrdinal(role);

export const main = (): i32 => {
  const roles: Role[] = [Role.Nobody, Role.Admin, Role.Guest];
  for (const role of roles) {
    console.log(ordinal(role));
  }
  console.log(enumCount(Role.Admin));
  return 0;
};
