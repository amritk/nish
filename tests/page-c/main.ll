; A page that calls two C files: `run(20)` is 41. The answer of tests/page-c.
source_filename = "main"
declare i32 @twice(i32)
declare i32 @report(i32)
define i32 @run(i32 %n) {
  %a = call i32 @twice(i32 %n)
  %b = call i32 @report(i32 %a)
  ret i32 %b
}
