// `enumOrdinal` of an enum whose values are 0 to N-1 in declaration order is
// the value itself: no `switch`, no call, no instruction. `enumCount` is the
// constant 3.
enum Light {
  Red,
  Amber,
  Green,
}

const ordinal = (light: Light): i32 => enumOrdinal(light);

const count = (light: Light): i32 => enumCount(light);

export const main = (): i32 => {
  const lights: Light[] = [Light.Red, Light.Amber, Light.Green];
  for (const light of lights) {
    console.log(ordinal(light));
  }
  console.log(count(Light.Green));
  return 0;
};
