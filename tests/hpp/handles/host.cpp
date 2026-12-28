// WP99 S18: drives lib.hpp's handle classes. The gates are this file's, so it
// sees a handle closed twice (an abort) and one never closed (the last line).
#include "lib.hpp"

#include <cstdio>
#include <cstdlib>
#include <type_traits>
#include <utility>
#include <vector>

struct Gate {
  int id;
  bool open;
};
static int live = 0;
extern "C" void *gate_open(int id) {
  ++live;
  return new Gate{id, true};
}
extern "C" void gate_close(void *p) {
  Gate *gate = static_cast<Gate *>(p);
  if (!gate->open) {
    std::printf("gate %d closed twice\n", gate->id);
    std::abort();
  }
  // Never deleted, so a second close is seen and not undefined.
  gate->open = false;
  --live;
  std::printf("close %d\n", gate->id);
}

static_assert(!std::is_copy_constructible_v<lib::Door> && !std::is_copy_assignable_v<lib::Door>);
static_assert(std::is_nothrow_move_constructible_v<lib::Door> && std::is_nothrow_move_assignable_v<lib::Door>);
static_assert(!std::is_convertible_v<::Door *, lib::Door>, "taking ownership is spelled");
static_assert(!std::is_convertible_v<lib::Door, ::Door *>);

static lib::Door passed(lib::Door door) { return door; }

int main() {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  {
    lib::Door door = lib::openDoor(1);
    std::printf("open %d id %d live %d\n", door.isOpen(), lib::idOf(door), live);
  }
  std::printf("scope live %d\n", live);
  {
    lib::Door a = lib::openDoor(2);
    lib::Door b = std::move(a);
    std::printf("moved %d %d\n", static_cast<bool>(a), lib::idOf(b));
    b = lib::openDoor(3);
    std::printf("assigned %d live %d\n", lib::idOf(b), live);
    lib::Door &self = b;
    b = std::move(self);
    std::printf("self %d live %d\n", lib::idOf(b), live);
    b = passed(std::move(b));
    std::printf("passed %d live %d\n", lib::idOf(b), live);
    b.reset();
    b.reset();
    std::printf("reset %d live %d\n", static_cast<bool>(b), live);
  }
  {
    std::vector<lib::Door> doors;
    for (int i = 10; i < 13; i++) {
      doors.push_back(lib::openDoor(i));
    }
    std::printf("vector live %d\n", live);
    doors.erase(doors.begin());
    std::printf("erased, first %d live %d\n", lib::idOf(doors.front()), live);
  }
  {
    lib::Door raw = lib::openDoor(20);
    ::Door *mine = raw.release();
    std::printf("released %d live %d\n", static_cast<bool>(raw), live);
    lib::Door back(mine);
  }
  {
    lib::Door none = lib::maybeDoor(-1);
    lib::Door some = lib::maybeDoor(30);
    std::printf("maybe %d %d\n", static_cast<bool>(none), static_cast<bool>(some));
    std::printf("or zero %d %d %d\n", lib::idOrZero(nullptr), lib::idOrZero(&none), lib::idOrZero(&some));
  }
  {
    auto failed = lib::tryDoor(-4);
    std::printf("try %d %.*s live %d\n", failed.has_value(), static_cast<int>(failed.error().size()),
                failed.error().data(), live);
    auto opened = lib::tryDoor(40);
    std::printf("try %d %d live %d\n", opened.has_value(), lib::idOf(*opened), live);
    lib::Door taken = std::move(*opened);
    std::printf("taken %d %d\n", static_cast<bool>(*opened), lib::idOf(taken));
    std::printf("step %d\n", *taken.step(2));
    auto back = taken.step(-2);
    std::printf("step %.*s\n", static_cast<int>(back.error().size()), back.error().data());
  }
  {
    lib::Room room = lib::openRoom(50);
    std::printf("room %d live %d\n", room.doorId(), live);
  }
  std::printf("end live %d\n", live);
  return 0;
}
