; What page-c asks of runtime/page-libc.c. `check` answers the line of the first
; thing that is wrong, or 0.
source_filename = "library"
declare i32 @heap_churn(i32)
declare i32 @heap_spend(i32)
declare i32 @heap_check()
declare i32 @host_check()
declare i32 @thread_check()
declare i32 @stack_check()
declare i32 @trap(i32)
define i32 @churn(i32 %rounds) {
  %r = call i32 @heap_churn(i32 %rounds)
  ret i32 %r
}
define i32 @spend(i32 %bytes) {
  %r = call i32 @heap_spend(i32 %bytes)
  ret i32 %r
}
define i32 @checkHeap() {
  %r = call i32 @heap_check()
  ret i32 %r
}
define i32 @checkHost() {
  %r = call i32 @host_check()
  ret i32 %r
}
define i32 @checkThreads() {
  %r = call i32 @thread_check()
  ret i32 %r
}
define i32 @checkStack() {
  %r = call i32 @stack_check()
  ret i32 %r
}
define i32 @misuse(i32 %which) {
  %r = call i32 @trap(i32 %which)
  ret i32 %r
}
