// What Herdr tells of folders and files, with the paths written as the engine writes them (paths.js).
import * as herdr from "herdr";
import { drive, posix } from "./paths.js";

/** The engine on this disk. */
export const BIN = `${posix(herdr.home?.() ?? "")}/.local/bin/herdr-kitd${drive(herdr.home?.()) ? ".exe" : ""}`;
/** The same object where there is nothing to change. */
const fixed = (x, key) => { if (!x) return x; const to = posix(x[key]); return to === x[key] ? x : { ...x, [key]: to }; };
export const home = () => posix(herdr.home());
export const appHome = () => posix(herdr.appHome());
export const WIN = () => drive(herdr.home());
export const agents = () => herdr.agents().map(a => fixed(a, "cwd"));
export const panes = () => herdr.panes().map(p => fixed(p, "cwd"));
export const spaces = () => herdr.spaces().map(s => fixed(s, "folder"));
export const focused = () => fixed(herdr.focused(), "cwd");
export const terminals = () => herdr.terminals().map(t => { const x = fixed(t, "cwd"), f = fixed(x.foreground, "cwd"); return f === x.foreground ? x : { ...x, foreground: f }; });
export const pickFolder = options => herdr.pickFolder(options).then(posix);
export const pickFiles = options => herdr.pickFiles(options).then(l => l?.map(posix) ?? l);
