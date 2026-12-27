; A page with two memories, as `nish --target wasm32` writes one: module storage
; the page mirrors in memory 1, and C that never allocates.
source_filename = "memories"
target datalayout = "e-m:e-p:32:32-p10:8:8-p20:8:8-i64:64-n32:64-S128-ni:1:10:20"
target triple = "wasm32-unknown-unknown"
; nish.memories 2
@nish_storage_0_data.data = global [1024 x i32] zeroinitializer, align 16
; nish.mirror nish_storage_0_data.data 4096
declare i32 @twice(i32)
define i32 @run(i32 %n) {
  %at = getelementptr inbounds [1024 x i32], [1024 x i32]* @nish_storage_0_data.data, i32 0, i32 %n
  store i32 %n, i32* %at, align 4
  %kept = load i32, i32* %at, align 4
  %r = call i32 @twice(i32 %kept)
  ret i32 %r
}
