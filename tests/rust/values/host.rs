// WP99 S16: the strings, buffers, enums, structs and results of
// tests/hpp/values/lib.ts from safe Rust.

#[allow(non_snake_case)]
mod nish {
    include!(env!("NISH_BINDINGS"));
}

use nish::{Nish, Shade, Text};

fn main() {
    let mut nish = Nish::init();

    println!("bytes {} {} {}", nish.byteSum(""), nish.byteSum("a\0b"), nish.byteSum("é"));
    let same: Text = nish.same("a\0b");
    println!("same {:?} {}", same.as_bytes(), same == *"a\0b");
    println!("joined {} [{:>8}]", nish.joined("né", "e"), nish.joined("a", "b"));
    println!("maybe {:?} {:?} {:?}", nish.maybeText(None), nish.maybeText(Some("")), nish.maybeText(Some("x")));

    println!("total {} {}", nish.total(&[]), nish.total(&[i32::MAX, i32::MAX, 1]));
    let mut items = [1.5, -2.0, 0.0];
    nish.twice(&mut items);
    println!("twice {items:?}");
    nish.twiceIfAny(Some(&mut items[1..]));
    nish.twiceIfAny(None);
    nish.twice(&mut []);
    println!("twice {items:?}");
    println!("count {:?} {:?}", nish.countUp(0), nish.countUp(4));
    println!("length {} {} {}", nish.lengthOr(None, -1), nish.lengthOr(Some(&[]), -1), nish.lengthOr(Some(b"abc"), -1));

    println!("flip {:?} {:?} {}", nish.flip(Shade::Dark), nish.flip(Shade::Light), Shade::Light as i32);
    println!("negate {} {}", nish.negate(true), nish.negate(false));
    let point = nish.makePoint(3.0, 4.0);
    println!("point {} {} {}", point.x(), point.y(), nish.lengthSquared(point));

    println!("half {:?} {:?}", nish.half(8), nish.half(7));
    println!("word {:?} {:?}", nish.firstWord("one two"), nish.firstWord("one"));
    println!("positive {:?} {:?}", nish.checkPositive(1), nish.checkPositive(0));
    println!("evens {:?} {:?}", nish.evens(3), nish.evens(-1));

    // What a call gave outlives the library's memory: it is a copy.
    let kept = nish.joined("kept ", "text");
    let numbers = nish.countUp(3);
    nish.reset();
    let _ = nish.joined("over", "written");
    println!("{kept} {numbers:?}");
    fn failed(nish: &Nish) -> Result<i32, Box<dyn std::error::Error>> {
        Ok(nish.half(3)?)
    }
    println!("{}", failed(&nish).unwrap_err());
}
