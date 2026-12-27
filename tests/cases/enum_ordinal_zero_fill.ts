// `new Array<K>(n)` fills with the number 0 whatever `K` holds. `Port` has no
// member 0, so its `switch` sends that value to its default edge, which
// answers 0: the ordinal is in range even for a value that is no member.
// `Rank` has one, declared last, and gets that member's ordinal.
enum Port {
  Http = 80,
  Https = 443,
}

enum Rank {
  First = 2,
  Second = 1,
  None = 0,
}

const portOf = (port: Port): i32 => enumOrdinal(port);

const rankOf = (rank: Rank): i32 => enumOrdinal(rank);

export const main = (): i32 => {
  const ports = new Array<Port>(1);
  const ranks = new Array<Rank>(1);
  console.log(portOf(ports[0]));
  console.log(rankOf(ranks[0]));
  return 0;
};
