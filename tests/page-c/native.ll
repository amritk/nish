; A native program with the same C: it exits with twice(21), 42.
source_filename = "main"
declare i32 @twice(i32)
define i32 @main() {
  %a = call i32 @twice(i32 21)
  ret i32 %a
}
