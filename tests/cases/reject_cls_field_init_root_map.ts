// Root storage keeps what a `new` built, initializers included, so a `Map`
// an initializer makes is refused like any `Map` a root reaches.
class World {
  names: Map<string, i32> = new Map<string, i32>();
  tick: i32 = 0;
}

const world = new Array<World | null>(1);

export const init = (): void => {
  world[0] = new World();
};
