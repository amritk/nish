// An object that holds an older one refuses what the block stores into it, as
// the older one does. It is still the block's own, so it may not leave either.
class Owner {
  name: string = "nobody";
}

class Pet {
  owner: Owner;

  constructor(owner: Owner) {
    this.owner = owner;
  }
}

export const main = (): i32 => {
  const owner = new Owner();
  let last = new Pet(owner);
  {
    using a = arena();
    const pet = new Pet(owner);
    last = pet;
  }
  console.log(last.owner.name);
  return 0;
};
