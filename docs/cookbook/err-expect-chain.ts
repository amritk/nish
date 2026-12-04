const open = (r: Result<i32, Failure<string>>): i32 => r.expect("open db")
