// Windows gives paths with "\", the engine with "/": here both become one. Elsewhere nothing changes. No Herdr here, the tests run it.
const DRIVE = /^[A-Za-z]:(?:[\\/]|$)/, SHARE = /^\\\\/;
/** A path of Windows, from a drive. */
export const drive = path => DRIVE.test(path ?? "");
export function posix(path) {
  if (typeof path !== "string" || !DRIVE.test(path) && !SHARE.test(path)) return path;
  const p = path.replaceAll("\\", "/").replace(/^\/\/\?\//, "");
  return DRIVE.test(p) ? p[0].toUpperCase() + p.slice(1) : p;
}
/** A whole path: from "/", or from a drive. */
export const isAbs = path => path.startsWith("/") || DRIVE.test(path);
