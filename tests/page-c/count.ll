; `run` answers how often the C's constructors have run.
source_filename = "count"
declare i32 @counted()
define i32 @run() {
  %r = call i32 @counted()
  ret i32 %r
}
