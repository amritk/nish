import { fetchText } from "pkg_http";

export const twice = (port: i32): i32 => (port > 0 ? fetchText(port) : 0);
