// A host sees only the exports of the files a build names. An export of a file the
// command line leaves out moves in its module's IR in three ways: its `define` is
// `hidden`, its symbol ends in `$` (a method's does not), and `; nish.exports` no
// longer lists it. `asOffered` puts all three back, so the modules need no list.
const changelog = "A host sees only the exports of the files a build names"

/**
 * `define hidden <linkage and type> @<symbol>` of a function the release offered:
 * one spelled apart or a method. Any other (one that takes a function, one the
 * compiler made from an arrow, the async runtime's own) was hidden already.
 */
const hiddenDefine =
  /^define hidden ([^@\n]*@)(?!nish\.async\.)(?=[\w.$]*\$fn\.|(?![\w.$]*\$arrow\d))([\w.$]*[.$][\w.$]*)(?=\()/gm

/** A `$` that ends a function's symbol, or the function's part of its async step's, frame type's or C callback's. */
const endingDollar = /(?<=@|%frame\.)([\w.$]+)\$(?=\.(?:resume|rest|cb)\b|(?![\w.$]))/g

/** The function a symbol belongs to: an async function's step is `<name>.resume`. */
const functionOf = (symbol) => symbol.replace(/\$(?:\.resume)?$|(?<=\$\w+)\.resume$/, "")

/**
 * The functions this module hands on: to another function, whose instance's name
 * holds them (`map$fn.9.lib$.twice` names nine characters, `lib$.twice`), or to C
 * as a callback (`visit$.cb.entry`).
 */
const passed = (text) => [
  ...[...text.matchAll(/\$fn\.(\d+)\./g)].map((match) => {
    const start = match.index + match[0].length
    return text.slice(start, start + Number(match[1])).replace(/^.*\$\./, "")
  }),
  ...[...text.matchAll(/@([\w.$]+)\$\.cb\.entry\(/g)].map((match) => match[1]),
]

/** Those of them this module defines: one it only declares is another module's. */
const passedOfItsOwn = (text) => {
  const declares = new Set([...text.matchAll(/^declare [^@\n]*@([\w.$]+)\$\(/gm)].map((match) => match[1]))
  return passed(text).filter((name) => !declares.has(name))
}

/**
 * A module's text with every hidden function offered to a host again, as the
 * release wrote it. `alreadyHidden` names the functions the release hid and
 * spelled apart too: nothing in the text tells those from the ones that moved.
 * A `--no-sidecars` module has no `; nish.exports` line, and moves the same way.
 * The module the build names keeps its exports, so one hidden there is put back
 * by nothing: only the symbols it reads from other modules are.
 */
const asOffered = (alreadyHidden) => (text, isNamed) => {
  const before = new Set(alreadyHidden(text))
  for (const match of text.matchAll(/^define internal [^@\n]*@([\w.$]+)\$\(/gm)) {
    before.add(match[1])
  }
  // An async function with a step and no `define` of its own is private: an
  // offered one always has the function that starts it.
  for (const match of text.matchAll(/^define internal [^@\n]*@([\w.$]+)\$\.resume\(/gm)) {
    if (!text.includes(`@${match[1]}$(`)) {
      before.add(match[1])
    }
  }
  const keeps = (symbol) =>
    before.has(functionOf(symbol)) || (!symbol.includes("$fn.") && /\$\.(?!resume$)/.test(symbol))
  const offered = [...text.matchAll(hiddenDefine)]
    .map((match) => match[2])
    .filter((symbol) => !keeps(symbol) && !symbol.includes("$fn."))
  if (isNamed && offered.length > 0) {
    return text
  }
  return text
    .replace(
      /^; nish\.exports$/m,
      () => `; nish.exports${offered.map((symbol) => ` ${functionOf(symbol)}`).join("")}`
    )
    .replace(hiddenDefine, (line, head, symbol) => (keeps(symbol) ? line : `define ${head}${symbol}`))
    .replace(endingDollar, (name, base) => (before.has(base) ? name : base))
}

/** The paths, one per word, of the `tests/link` programs whose directories `names` lists. */
const links = (names) => words(names).map((name) => `tests/link/${name}/main`)

const words = (list) => list.trim().split(/\s+/)

/**
 * One row per program and file. The programs are spelled out, never read from the
 * disk: a pattern would also excuse a program that should have kept its exports.
 */
const rows = (programs, files, why) =>
  programs.flatMap((program) => files.map((file) => ({ program: `${program}.ts`, file, changelog, why })))

/** The sidecars are named for the program's first file. */
const sidecars = (programs, extensions, why) =>
  programs.flatMap((program) =>
    rows(
      [program],
      extensions.map((extension) => `${program.split("/").pop()}${extension}`),
      why
    )
  )

/** Programs whose four sidecars all listed an export of a file the build does not name. */
const listed = [
  ...words(`
  bench/gfx-raytrace/main bench/http1-parse/main bench/http1-request/main bench/http3-fields/main
  bench/httparena/main
  bench/jwt-verify/main bench/lexer bench/pg-decode/main bench/quic-goodput
  bench/runtime-copies/main bench/sha256-block/main bench/sha256/main bench/sqlite-feed/main
  bench/wp28-s6/main bench/wp68-be-load bench/wp68-grow bench/wp68-grow-policy
  bench/wp68-json-escape bench/wp68-utf8
  docs/cookbook/mod-main examples/multi/main examples/relay/main src/analysis/arena-report
  src/analysis/attributes src/analysis/bounds src/analysis/compact-rule src/analysis/escape
  src/analysis/fill-dead src/analysis/inline-arrays src/analysis/panics src/analysis/ranges
  src/break/break src/break/director src/break/game src/break/gfx src/break/intro src/break/menu
  src/break/settings-file src/break/sound src/break/voices src/capabilities/capabilities
  src/capabilities/lock src/capabilities/report src/checker/annotations src/checker/arrays
  src/checker/assignment src/checker/builtins src/checker/c-layout src/checker/checker
  src/checker/constants src/checker/context src/checker/declarations src/checker/expressions
  src/checker/generics src/checker/hygiene src/checker/loop-flow src/checker/members
  src/checker/nish-modules src/checker/program src/checker/result src/checker/script
  src/checker/statements src/checker/std-modules src/checker/structs src/checker/symbols
  src/checker/types src/checker/validator src/checker/variadic src/checker/visibility
  src/codegen/arrays src/codegen/builtins src/codegen/by-value src/codegen/c-abi
  src/codegen/c-fields src/codegen/c-union src/codegen/checked-strings src/codegen/classes
  src/codegen/control src/codegen/debug src/codegen/emit src/codegen/ir src/codegen/ops
  src/codegen/result src/codegen/runtime src/codegen/strings src/codegen/tbaa src/codegen/util
  src/compile src/contracts/caller src/contracts/fault src/contracts/fault-eval
  src/contracts/violation src/contracts/window src/diagnostics/diagnostics src/diagnostics/fix
  src/driver/build-cache src/driver/cli-style src/driver/compilation src/driver/link-inputs
  src/driver/manifest src/driver/options src/driver/packages src/driver/run-cache
  src/driver/upgrade src/driver/watch src/dump/ast src/dump/checked src/dump/dump
  src/dump/tokens src/emit-ts/control src/emit-ts/edits src/emit-ts/emit-ts src/emit-ts/failure
  src/emit-ts/numbers src/emit-ts/records src/emit-ts/storage src/emit-ts/strings
  src/features/accumulate/check src/features/accumulate/emit src/features/async/check
  src/features/async/emit src/features/builder/builder src/features/builder/check
  src/features/builder/emit src/features/builder/report src/features/collections/emit
  src/features/collections/fusion src/features/compat/compat src/features/compat/date
  src/features/compat/defaults src/features/compat/overloads src/features/dyn/dispatch
  src/features/dyn/emit src/features/dyn/messages src/features/dyn/places
  src/features/dyn/refuse src/features/failure/failure src/features/failure/seams
  src/features/fnrefs/emit src/features/fnrefs/fnrefs src/features/fnrefs/places
  src/features/handles/handles src/features/handles/ties src/features/json/emit
  src/features/json/literal-key src/features/json/typed src/features/module-storage/c-global-rules
  src/features/module-storage/c-globals src/features/module-storage/host
  src/features/module-storage/mirror src/features/module-storage/root
  src/features/module-storage/storage src/features/module-storage/twins
  src/features/parallel/emit src/features/parallel/parallel src/features/region/check
  src/features/region/emit src/features/region/region src/features/region/rules
  src/features/secret/emit src/features/secret/secret src/features/shm-window/emit
  src/features/shm-window/window src/features/simd/hints src/features/simd/kernels
  src/features/simd/simd src/features/temporal/global src/features/temporal/tzdata
  src/interop/abi src/interop/cargo src/interop/dts src/interop/header src/interop/hpp
  src/interop/napi src/interop/rust src/interop/store-class src/interop/store-loader src/interop/wasm
  src/portability/numbers
  src/portability/portability src/portability/records src/portability/strings src/support/ice
  src/support/paths src/syntax/ast-text src/syntax/lexer src/syntax/parents src/syntax/parser
  src/tools/c-import/annotations src/tools/c-import/ast-stream src/tools/c-import/c-import
  src/tools/c-import/cjson src/tools/c-import/companion src/tools/c-import/cpp
  src/tools/c-import/cpp-import src/tools/c-import/format src/tools/c-import/handles
  src/tools/c-import/layout src/tools/c-import/ownership src/tools/proto/cli
  src/tools/proto/emit src/tools/proto/lex src/tools/proto/parse src/tools/schema/cli
  src/tools/schema/constraints src/tools/schema/decimal src/tools/schema/emit
  src/tools/schema/read-module src/tools/schema/reverse tests/cases/font_coverage/main
  tests/cases/font_made/main tests/cases/font_refused/main tests/cases/font_tables/main
  tests/cases/ui_text_lines/main tests/differential/corpus/const_modules/main
  tests/differential/corpus/modules_basic/main tests/differential/corpus/modules_diamond/main
  tests/parser/names-modules
`),
  ...links(`
  alias_export_array allow_panics_relaxed argv_import arr_bounds_returned_import arr_find_mask
  async_across_modules async_await_all_lanes async_await_all_retain async_await_all_small
  async_cancel async_fd_reuse async_lane_abi async_lane_cancel async_lane_probe
  async_late_completion async_poller_fail async_race_all async_readable async_region_per_task
  async_region_recycle async_slab_flat async_spawn_args async_sync_main_loop async_timer_order
  bounds_const_range bounds_length_guard bounds_quotient_argument bounds_temporal_forms
  bounds_wide_literal_divisor break_core break_core_wasm break_gfx break_intro break_menu
  break_settings break_sound break_sound_wav by_value_shadow c_callback_forward c_callback_only_null
  c_callback_panic c_callback_thread c_symbol_private_libm caps_dep_unsafe_import
  caps_policy_granted caps_policy_manifest_escaped_harmless caps_policy_manifest_granted
  caps_same_name_handed caps_same_name_root_module caps_same_name_shared caps_same_name_shared_two
  cg_sec_join_limit cg_sec_new_array_f64 cg_sec_new_array_i64 cg_sec_new_array_nan
  cg_sec_new_array_negative cg_sec_new_array_wrap cg_sec_push_limit class_clash_after_package
  class_clash_constructor class_clash_method class_private_json class_private_pair
  class_private_paths class_private_stored_name closure_wasm32 const_export const_import_order
  const_read_later const_table_export contract_violation_fault_settled
  correctness_remainder_literal_quiet crypto_aes crypto_aes_agree crypto_aes_f64 crypto_aes_into
  crypto_aes_into_f64 crypto_aes_wipes crypto_aes_wipes_f64 crypto_base64url_k1_copies crypto_bcrypt
  crypto_bcrypt_f64 crypto_chacha20poly1305 crypto_chacha20poly1305_f64 crypto_ct_k1_copies
  crypto_ed25519 crypto_ed25519_f64 crypto_held_derive crypto_hkdf crypto_hkdf_expand_label
  crypto_hkdf_expand_label_f64 crypto_hkdf_expand_label_long_label crypto_hkdf_expand_label_secret
  crypto_hkdf_expand_label_secret_f64 crypto_hkdf_f64 crypto_hkdf_k1_bounds
  crypto_hkdf_k1_bounds_f64 crypto_hkdf_scratch crypto_hkdf_scratch_f64 crypto_hkdf_wycheproof
  crypto_hkdf_wycheproof_f64 crypto_hmac crypto_hmac_f64 crypto_hmac_k1_verify
  crypto_hmac_k1_verify_f64 crypto_hmac_wycheproof crypto_hmac_wycheproof_f64 crypto_jwt
  crypto_jwt_f64 crypto_jwt_wycheproof crypto_jwt_wycheproof_f64 crypto_mldsa crypto_mldsa_f64
  crypto_mldsa_proven crypto_mlkem crypto_mlkem_f64 crypto_p256 crypto_p256_ecdh crypto_p256_f64
  crypto_p384 crypto_pki crypto_pki_dns_constraint crypto_pki_f64 crypto_pki_malformed crypto_rsa
  crypto_rsa_sign crypto_rsa_sign_f64 crypto_rsa_sign_interop crypto_sha1 crypto_sha1_f64
  crypto_sha256 crypto_sha256_f64 crypto_sha2_lengths crypto_sha2_lengths_f64 crypto_sha3
  crypto_sha3_f64 crypto_sha512 crypto_sha512_f64 crypto_wycheproof_rsa crypto_x25519
  crypto_x25519_f64 crypto_x25519_ten_limbs crypto_x509 crypto_x509_audit crypto_x509_f64
  crypto_x509_malformed cycle deny_panics_async diamond duplicate_internal dyn_private_clash
  enum_export_ir enum_export_ir_local export_declare_handle ffi_nul_guarded ffi_nul_includes
  fnref_sidecar_emit_dts fnref_sidecar_emit_header fnref_sidecar_emit_header_nullable
  fnref_sidecar_emit_napi fnref_sidecar_wasm32 generic_class_clash_after_package generic_import
  generic_import_chain generic_import_inferred_closure generic_method_import generic_two_importers
  gfx_stream httparena_entry identity_symlink_dotdot json_writer_literal_keys map_own_class
  map_private_beside_global
  misuse_contract module_private_generic module_private_helpers module_private_mixed
  module_private_outside module_private_spawn module_stem_clash module_target_std_twin
  module_target_twin named_files_callback named_files_contract named_files_forward
  named_files_import_back named_files_ir named_files_result napi_async_bytes
  net_buffer_pool_misgiven net_buffer_pool_spent net_fetch_async net_fetch_async_coding
  net_fetch_async_dns_slow net_fetch_async_flat net_fetch_async_h2_pool net_fetch_async_h2_pool_flat
  net_fetch_async_https net_fetch_async_https_flat net_fetch_async_overlap net_fetch_async_policy
  net_grpc net_grpc_buffer net_grpc_interop net_grpc_memory net_grpc_started net_grpc_window
  net_handler net_handler_bomb net_handler_descriptors net_handler_lifo net_handler_open
  net_handler_overlong net_handler_pipelined_stream net_handler_refused net_handler_rest_close
  net_handler_shed net_handler_short net_handler_steps net_handler_steps_split
  net_handler_try_answers net_handler_unbegun net_hpack net_hpack_f64 net_hpack_repeat
  net_hpack_repeat_f64 net_http1 net_http1_client net_http1_client_f64 net_http1_commit_window
  net_http1_f64 net_http1_parse_diff net_http1_server net_http1_server_bad_config_tls
  net_http1_server_f64 net_http1_server_implicit_end net_http1_server_send_body net_http2
  net_http2_bad_config_tls net_http2_cleartext net_http2_cleartext_bad_slots
  net_http2_cleartext_bad_timeout net_http2_client net_http2_client_errors
  net_http2_client_errors_f64 net_http2_client_f64 net_http2_end_stream net_http2_end_stream_f64
  net_http2_end_stream_h2c net_http2_end_stream_held net_http2_errors net_http2_errors_f64
  net_http2_f64 net_http2_frame net_http2_frame_f64 net_http2_hpack_bomb net_http2_hpack_bomb_f64
  net_http2_hpack_table net_http2_hpack_table_f64 net_http2_reset net_http2_stream net_http2_tls
  net_http2_tls_f64 net_http3 net_http3_bad_body_chunk net_http3_bad_config net_http3_bad_credit
  net_http3_bad_local_limit net_http3_bad_reset_budget net_http3_bad_uni_limit
  net_http3_bad_write_chunk net_http3_ecn net_http3_ecn_f64 net_http3_errors net_http3_errors_f64
  net_http3_f64 net_http3_file_date net_http3_file_date_f64 net_http3_frame net_http3_frame_f64
  net_http3_server net_http3_server_bad_config net_http3_server_bad_head_timeout
  net_http3_server_bad_idle_timeout net_http3_server_ctor_timeout net_http3_server_f64
  net_http3_server_listen_wide net_http3_server_refused_config net_http3_write_window net_http_date
  net_http_date_f64 net_http_fetch net_http_fetch_f64 net_http_fetch_tls net_http_fetch_tls12
  net_http_fetch_tls_client_cert net_http_fields net_http_fields_f64 net_http_server
  net_http_server_bad_limit net_http_server_bad_listen net_http_server_bad_param
  net_http_server_bad_watch net_http_server_block_edges net_http_server_block_edges_tls
  net_http_server_caps net_http_server_carriers net_http_server_end_short
  net_http_server_end_unstarted net_http_server_flush net_http_server_foreign
  net_http_server_h1_fields net_http_server_h1_head net_http_server_h1_slots net_http_server_h1_tls
  net_http_server_h1_tls_slots net_http_server_h1_tls_twice net_http_server_h1_tls_wait
  net_http_server_h1_twice net_http_server_h2_connect net_http_server_h2_head
  net_http_server_h2_refused net_http_server_h2_slots net_http_server_h2_stall
  net_http_server_h2_twice net_http_server_h2c net_http_server_h2c_default_refused
  net_http_server_h2c_lazy_cost net_http_server_h2c_lazy_mixed net_http_server_h2c_lazy_refused
  net_http_server_h2c_lazy_reuse net_http_server_h2c_preface net_http_server_h2c_preface_drain
  net_http_server_h2c_preface_ended net_http_server_h2c_preface_full net_http_server_h2c_preface_h1
  net_http_server_h2c_preface_late net_http_server_h2c_preface_partial
  net_http_server_h2c_preface_pri net_http_server_h2c_preface_release
  net_http_server_h2c_preface_silent net_http_server_h3_head net_http_server_h3_slots
  net_http_server_h3_twice net_http_server_h3_webtransport net_http_server_h3_zero_timeout
  net_http_server_lazy_pool net_http_server_lazy_slots net_http_server_lifecycle
  net_http_server_matrix net_http_server_refused net_http_server_send_window
  net_http_server_start_fields net_http_server_start_length net_http_server_start_refused
  net_http_server_start_status net_http_server_start_twice net_http_server_steps
  net_http_server_steps_full net_http_server_steps_split net_http_server_stream
  net_http_server_stream_freed net_http_server_take_none net_http_server_timeouts
  net_http_server_trailers_after_end net_http_server_trailers_ended net_http_server_trailers_fields
  net_http_server_trailers_h1 net_http_server_trailers_h1_short net_http_server_trailers_h3
  net_http_server_trailers_short net_http_server_trailers_unsent net_http_server_trailers_unstarted
  net_http_server_turn_bound net_http_server_unbegun net_http_server_wait_tls
  net_http_server_write_long net_http_server_write_unstarted net_http_server_write_window
  net_http_server_ws net_interop_server net_interop_server_f64 net_loopback net_loopback_f64
  net_outbound net_outbound_f64 net_prefork_spread net_proto_getsum net_protobuf net_protobuf_f64
  net_qpack net_qpack_f64 net_quic_conn net_quic_conn_f64 net_quic_conn_parts
  net_quic_conn_parts_f64 net_quic_conn_replay net_quic_conn_replay_f64 net_quic_datagram
  net_quic_datagram_f64 net_quic_ecn net_quic_ecn_f64 net_quic_frame net_quic_frame_f64
  net_quic_lifecycle net_quic_lifecycle_f64 net_quic_lifecycle_replay net_quic_lifecycle_replay_f64
  net_quic_listener net_quic_listener_bad_window net_quic_listener_f64 net_quic_memory
  net_quic_memory_f64 net_quic_packet net_quic_packet_f64 net_quic_path net_quic_path_f64
  net_quic_prefork net_quic_recovery net_quic_recovery_f64 net_quic_server_wipes
  net_quic_server_wipes_f64 net_quic_stream net_quic_stream_f64 net_quic_stream_ready
  net_quic_stream_ready_f64 net_quic_wipes net_quic_wipes_f64 net_quic_worker net_relay
  net_relay_bad_hello net_relay_bad_idle net_relay_bad_path net_relay_bad_peers
  net_relay_bad_per_peer net_relay_bad_pool net_relay_bad_rate net_relay_bad_sessions
  net_relay_bad_spare net_relay_bad_stats net_relay_encode_window net_relay_f64 net_relay_forged
  net_relay_frame_window net_relay_grant_window net_relay_json_window net_relay_no_poll
  net_relay_soak net_request_memory net_router net_router_f64 net_serve net_serve_burst
  net_serve_deadline net_serve_deadline_default net_serve_hangup net_serve_head_drain
  net_serve_idle_record net_serve_lent_window net_serve_many_bursts net_serve_pg
  net_serve_pipelined_flat net_serve_queued_wait net_serve_raw net_serve_rss_flat
  net_serve_server_field net_serve_shutdown net_serve_slot_reuse net_serve_slow_handlers net_static
  net_static_memory_rounds net_static_slow_reader net_static_started net_tcp_nodelay_shared
  net_tcp_reuseport_spread net_tls12_client net_tls12_client_f64 net_tls12_prf net_tls12_prf_f64
  net_tls12_record net_tls12_record_f64 net_tls_client_auth net_tls_client_handshake
  net_tls_client_record net_tls_client_refusals net_tls_client_tcp net_tls_ecdsa net_tls_ecdsa_f64
  net_tls_ext_alpn net_tls_ext_f64 net_tls_ext_hrr net_tls_ext_quic net_tls_ext_refusals
  net_tls_ext_sni net_tls_memory net_tls_memory_f64 net_tls_p256 net_tls_psk_many net_tls_psk_wire
  net_tls_psk_wire_f64 net_tls_record_f64 net_tls_record_refusals net_tls_record_rfc8448
  net_tls_record_size_limit net_tls_record_size_limit_f64 net_tls_record_tcp net_tls_record_tcp_f64
  net_tls_resume net_tls_resume_bench net_tls_resume_f64 net_tls_rfc8448 net_tls_rfc8448_f64
  net_tls_rsa_server net_tls_ticket net_tls_ticket_f64 net_tls_wipes net_tls_wipes_f64
  net_unix_exchange net_url_parse net_url_parse_f64 net_websocket net_websocket_batch
  net_websocket_f64 net_webtransport net_webtransport_bad_datagrams
  net_webtransport_bad_datagrams_off net_webtransport_bad_idle net_webtransport_bad_layer
  net_webtransport_bad_pending net_webtransport_bad_pending_high net_webtransport_bad_rate
  net_webtransport_bad_sessions net_webtransport_bad_streams net_webtransport_bad_streams_high
  net_webtransport_close_window net_webtransport_datagram_window net_webtransport_f64
  net_webtransport_stream_window net_webtransport_whole_window net_webtransport_write_window
  net_write2 no_panic_default no_panic_unlisted optional_chain_modules package_workspace
  param_default_import param_modules pkg_link_cpp pkg_link_flags pkg_link_own
  port_utf8_offset_walk_limits range_exit_export range_export_unproven
  region_capture_function_param_fixes region_file_io rt_sec_path_nul rt_sec_read_cap
  rt_sec_wasm_arena sound_compose sound_effects sound_foley sound_guns sound_mixer sound_music
  sound_parts sound_room sqlite_link sqlite_link_threads sqlite_memory std_bytes_copy_proved std_fsm
  std_fsm_diag std_fsm_diag_f64 std_fsm_duplicate std_fsm_duplicate_f64 std_fsm_empty
  std_fsm_empty_f64 std_fsm_f64 std_fsm_large std_fsm_large_f64 std_fsm_mask std_fsm_mask_f64
  std_fsm_names std_fsm_names_f64 std_fsm_no_transition std_fsm_no_transition_f64
  std_fsm_trace_capacity std_fsm_trace_capacity_f64 std_fsm_trace_range std_fsm_trace_range_f64
  std_fsm_unreachable std_fsm_unreachable_f64 std_gzip_into std_gzip_small std_json
  std_json_conformance std_json_field_closed_world std_json_format std_json_schema
  std_json_schema_ajv std_json_schema_f64 std_json_schema_http std_json_schema_http_f64
  std_json_typed std_json_value std_json_writer std_pbkdf2 std_pbkdf2_f64 std_postgres_replay
  std_postgres_tls std_property std_property_f64 std_property_fail std_property_fail_f64 std_regex
  std_regex_f64 std_regex_unicode std_temporal_tzif std_testing std_text std_text_code_points_native
  std_text_f64 std_text_pad_native std_text_pad_non_ascii_fill std_text_pad_start_non_ascii_fill
  std_text_split_empty_separator std_text_split_limit std_text_split_limit_empty_separator
  std_text_to_fixed std_text_to_fixed_negative_digits std_text_to_fixed_proved
  std_text_to_fixed_too_many_digits std_yaml std_yaml_scans storage_import_record
  storage_lend_import strict tail_call_depth tail_call_depth_debug temporal_global_shadow
  tfb_async_db tfb_async_entry tfb_db tfb_entry two_file web_frameworks_entry window_near_generic
  wp68_be_load
`),
]

/** The same, less the loader: it never had those exports, which need more than a page gives. */
const listedButNotLoaded = [
  ...words(`
  bench/awfy/main bench/chacha20 bench/http-app-carrier bench/http1-server
  bench/techempower/main examples/http-app/main tests/cases/ui_atlas_shelves/main
  tests/cases/ui_tokens_module/main
`),
  ...links(`
  alias_export_chain alias_export_class alias_export_generic alias_export_imported_class
  alias_export_ir alias_export_ir_local alias_export_nullable alias_export_rename
  alias_export_result arr_with_capacity_string async_lane_deadline async_lane_spawn
  async_recycle_fresh async_spawn_shared_outlives atomic_root_threads caps_same_name_root_shared
  cg_sec_boxed_new_array class_export class_import_rename class_import_rename_pair
  class_import_rename_private class_import_rename_swap class_import_rename_uses
  class_private_c_names class_private_reach cls_field_init_import cls_inline_array_exported
  cls_inline_array_header context_ok_handed_through crypto_pki_limbo crypto_rsa_sign_proven
  deny_panics_entropy dyn_imported_iface enum_export_cycle enum_export_diamond enum_export_rename
  enum_export_uses enum_member_type_import error_cross_module export_c_symbol_allowed
  failure_context_caps failure_find_cause_code_type failure_time_caps ffi_c_layout_shadow
  generic_class_clash generic_class_clash_signature generic_constraint_import
  generic_constraint_import_back generic_import_inferred generic_import_inferred_held
  iface_import_rename iface_same_name_imported json_check_state json_constraints
  map_extras_two_modules map_extras_user_names map_two_modules map_walk_two_modules
  net_fetch_async_wake net_http1_server_bad_config net_http1_server_bad_head
  net_http1_server_bad_head_timeout net_http1_server_bad_linger net_http1_server_bad_linger_bytes
  net_http1_server_bad_message net_http_app net_multipart_read net_proto_classes net_url_encode
  range_export range_export_dts range_export_foreign range_export_header range_export_napi
  range_export_napi_async reachable_struct reachable_struct_chain reachable_struct_return
  region_child_stale result_import schema_decode schema_presence schema_refs std_compress_node
  std_input std_json_equal std_json_number std_json_pointer std_json_schema_file
  std_json_schema_file_f64 std_pair_array std_pair_f64 std_pair_held std_pair_nested std_pair_scalar
  std_postgres_async std_postgres_async_cancel std_postgres_async_flat std_postgres_async_handshake
  std_postgres_async_pipeline std_postgres_async_reconnect std_temporal std_temporal_zoned
  std_term_probe std_testing_fail std_yaml_json_golden std_yaml_lines std_yaml_lines_native
  struct_array_field struct_reach_ranged
`),
]

/** Both compilers refuse these for a sidecar, so only a `--no-sidecars` run compares them. */
const uiTrees = words(`
  bind_dirty bind_refs bind_scopes bind_setters bind_styles input_controls layout_absolute layout_align
  layout_aspect layout_baseline layout_box layout_chrome layout_content layout_dirty layout_flex
  layout_gap layout_justify layout_lines layout_margin layout_measure layout_mixed layout_sizes
  scenario_hud scenario_input scenario_list scenario_theme text_input_edit text_input_frames
  text_input_memory text_input_outside tokens_swap
`).map((name) => `tests/cases/ui_${name}/main`)

const unlisted = "The exports of a file the build does not name are left out."
const byValue = "An unnamed file's function gives its `Result` by value, not packed the way C reads it."
const handles =
  "No host calls an unnamed file's function, so the wrappers that check a host's handle are gone."
const crossing =
  "An unnamed file offers a page nothing, so its module no longer names what a page's call needs of the runtime."
const spawnsOnly =
  "No host calls an unnamed file's `async` export, so it has no entry, and one that only spawns is a plain function."
const undriven =
  "No host calls an unnamed file's export, so an `async` one has no entry that runs its task to the end."
const reset = "The private method `SlotState.reset` was hidden already, beside methods that are hidden now."
const besideAccept =
  "An unnamed file's export is spelled apart, beside the declaration of `Http1Server.acceptFrom` the release lacks."
const besideKeyQuoted =
  "An unnamed file's export is spelled apart, beside the declaration of `JsonWriter.keyQuoted`, which lost a parameter."
const unspelled =
  "Only an unnamed file's export has the type that no host can spell, so the build is accepted."

export const declared = [
  {
    changelog,
    why: "An export of a file the build does not name is hidden, spelled apart and unlisted.",
    undo: asOffered(() => []),
  },
  {
    changelog,
    why: "The same, in a module that hands on private functions, which were hidden already.",
    undo: asOffered(passed),
  },
  {
    changelog,
    why: "The same, in a module that hands on its own private functions and an unnamed file's export.",
    undo: asOffered(passedOfItsOwn),
  },
  ...sidecars(listed, [".d.ts", ".h", ".mjs", ".napi.c"], unlisted),
  ...sidecars(listedButNotLoaded, [".d.ts", ".h", ".napi.c"], unlisted),
  ...sidecars(links("ffi_handle_lent ffi_handle_owned"), [".h"], unlisted),
  ...sidecars(links("napi_async_export"), [".d.ts", ".h", ".mjs", ".napi.c"], unlisted),
  ...rows(links("napi_async_export"), ["later.ll", "main.ll"], spawnsOnly),
  ...rows(["examples/multi/main"], ["main.ll", "math.ll"], byValue),
  ...rows(links("async_lane_abi"), ["lib.ll", "main.ll"], byValue),
  ...rows(links("named_files_result"), ["main.ll", "util.ll"], byValue),
  ...rows(links("napi_async_bytes"), ["bytes.ll", "main.ll"], byValue),
  ...rows(links("ffi_handle_lent"), ["gpu.ll"], handles),
  ...rows(links("ffi_handle_owned"), ["context.ll"], handles),
  ...rows(
    links("break_core_wasm"),
    words("director.ll game.ll gfx.ll levels.ll menu.ll raster.ll"),
    crossing
  ),
  ...rows(
    links(`
  async_across_modules async_await_all_lanes async_await_all_retain async_await_all_small
  async_lane_cancel async_lane_deadline async_lane_spawn async_poller_fail async_race_all
  async_readable async_recycle_fresh async_spawn_args async_spawn_shared_outlives
  async_sync_main_loop async_timer_order deny_panics_async
`),
    ["lib.ll"],
    undriven
  ),
  ...rows(links("net_fetch_async_wake"), ["wake.ll"], undriven),
  ...rows(
    links(`
  net_http_server_block_edges_tls net_http_server_h1_tls net_serve_burst net_serve_deadline
  net_serve_deadline_default net_serve_hangup net_serve_head_drain net_serve_idle_record
  net_serve_lent_window net_serve_many_bursts net_serve_pg net_serve_pipelined_flat net_serve_raw
  net_serve_rss_flat net_serve_server_field net_serve_shutdown net_serve_slot_reuse
  net_serve_slow_handlers net_static_slow_reader tfb_async_db tfb_async_entry
`),
    ["net_serve_client.ll"],
    undriven
  ),
  ...rows(
    links(`
  net_fetch_async net_fetch_async_dns_slow net_fetch_async_flat net_fetch_async_overlap
  net_fetch_async_policy net_serve_pg std_postgres_async std_postgres_async_cancel
  std_postgres_async_flat std_postgres_async_handshake std_postgres_async_pipeline
  std_postgres_async_reconnect tfb_async_db
`),
    ["server.ll"],
    undriven
  ),
  ...rows(links("net_fetch_async_h2_pool"), ["batch.ll", "edges.ll"], undriven),
  ...rows(links("net_fetch_async_policy"), ["net_fetch_async_server.ll"], undriven),
  ...rows(links("net_serve"), ["client.ll"], undriven),
  ...rows(links("tfb_async_db"), ["async-db-server.ll", "backend.ll"], undriven),
  ...rows(links("closure_wasm32"), ["main.ll", "ops.ll"], crossing),
  ...rows(links("gfx_stream"), ["main.ll", "stream.wasm32.ll"], crossing),
  ...rows(links("net_http1_server"), ["harness.ll"], reset),
  ...rows(
    links("net_http1_server_f64 net_interop_server net_interop_server_f64 net_tls_rsa_server"),
    ["net_http1_server_harness.ll"],
    reset
  ),
  ...rows(["bench/wp68-grow"], ["wp68-grow.ll"], besideAccept),
  ...rows(
    links("net_http_server_bad_listen net_http_server_send_window"),
    ["main.ll", "taken.ll"],
    besideAccept
  ),
  ...rows(links("std_json_schema"), ["ask.ll", "dialects.ll", "suite.ll"], besideKeyQuoted),
  ...rows(links("std_json_schema_ajv"), ["ask.ll"], besideKeyQuoted),
  ...rows(links("std_json_schema_f64"), ["ask.ll", "dialects.ll"], besideKeyQuoted),
  ...rows(links("std_json_schema_file std_json_schema_file_f64"), ["cases.ll"], besideKeyQuoted),
  ...rows(
    links(`
  cause_kept dyn_unnamed_class dyn_unnamed_in_template dyn_unnamed_signature
  enum_ordinal_generic_imported enum_string_export fnref_cross_module named_files_fnref
  named_files_fnref_field struct_reach_fnref union_export
`),
    ["exit"],
    unspelled
  ),
  ...rows([...uiTrees, ...links("named_files_header named_files_napi")], ["exit"], unspelled),
]
