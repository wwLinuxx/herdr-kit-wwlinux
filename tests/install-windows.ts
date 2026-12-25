// install.ps1 the way a person runs it, `irm … | iex`, against a release served from a folder: a home of its own, a stand-in for herdr-app.
// Needs target/release/herdr-kitd.exe and rustc. bun tests/install-windows.ts
import { mkdtemp, mkdir, rm, exists, readdir, appendFile, copyFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const repo = join(import.meta.dir, ".."), target = process.env.CARGO_TARGET_DIR ?? join(repo, "target");
// A space and another alphabet, as a person's folder may have.
const dir = await mkdtemp(join(tmpdir(), "kit install Ж-")), home = join(dir, "home"), app = join(home, ".config", "herdr-app"), temp = join(dir, "temp"), releases = join(dir, "releases");
const bin = join(home, ".local", "bin", "herdr-kitd.exe"), system = process.env.SystemRoot!;
let bad = 0;
const ok = (is: unknown, what: string, more = "") => { console.log(is ? "ok  " : "FAIL", what, is ? "" : more); if (!is) bad++; };
const env: Record<string, string> = {
  SystemRoot: system, windir: system, SystemDrive: process.env.SystemDrive!, ComSpec: process.env.ComSpec!, OS: "Windows_NT", PATHEXT: ".COM;.EXE;.BAT;.CMD",
  PROCESSOR_ARCHITECTURE: process.env.PROCESSOR_ARCHITECTURE!, PATH: [join(dir, "bin"), join(system, "System32"), join(system, "System32", "WindowsPowerShell", "v1.0")].join(";"),
  USERPROFILE: home, LOCALAPPDATA: join(dir, "local"), APPDATA: join(dir, "roaming"), TEMP: temp, TMP: temp, HERDR_APP_HOME: app, HERDR_KIT_STATE: join(dir, "state"),
};

const server = Bun.serve({ hostname: "127.0.0.1", port: 0, async fetch(r) {
  const file = Bun.file(join(releases, decodeURIComponent(new URL(r.url).pathname)));
  return await file.exists() ? new Response(file) : new Response("no", { status: 404 });
} });
const url = `http://127.0.0.1:${server.port}`;
const shell = process.env.KIT_SHELL ?? "powershell.exe";
async function ps(command: string, more: Record<string, string> = {}) {
  const p = Bun.spawn([shell, "-NoProfile", "-NonInteractive", "-Command", `[Console]::OutputEncoding = [Text.Encoding]::UTF8; ${command}`], { env: { ...env, HERDR_KIT_RELEASES: url, ...more }, cwd: dir, stdout: "pipe", stderr: "pipe" });
  const [out, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
  return { code: await p.exited, all: out + err, last: out.trim().split(/\r?\n/).at(-1) ?? "" };
}
const quoted = (s: string) => `'${s.replaceAll("'", "''")}'`;
// As `irm <address> | iex` does it, with the script of this checkout.
const piped = (more: Record<string, string> = {}, script = join(repo, "install.ps1")) => ps(`Get-Content -Raw -Encoding UTF8 -LiteralPath ${quoted(script)} | Invoke-Expression; exit $LASTEXITCODE`, more);
const kitd = (...a: string[]) => Bun.spawnSync([bin, ...a], { env, stdin: "ignore" });
const json = (p: string) => Bun.file(p).json();
try {
  for (const d of [join(dir, "bin"), temp, join(dir, "local"), join(dir, "roaming")]) await mkdir(d, { recursive: true });
  for (const at of ["latest/download", "download/v9.9.9"]) {
    const p = Bun.spawnSync([shell, "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, ".github", "pack.ps1"), join(target, "release", "herdr-kitd.exe"), join(releases, at)]);
    if (p.exitCode) throw new Error(p.stderr.toString());
  }

  let r = await piped();
  ok(r.code && r.all.includes("herdr.dev") && r.last.startsWith("herdr-kit is not installed"), "without Herdr it says where to get it", r.all);

  // A herdr-app that writes down what it is asked.
  await Bun.write(join(dir, "stub.rs"), `fn main() { let a: Vec<String> = std::env::args().skip(1).collect();
    use std::io::Write; let mut f = std::fs::OpenOptions::new().append(true).create(true).open(std::path::Path::new(&std::env::var_os("USERPROFILE").unwrap()).join("called")).unwrap();
    writeln!(f, "{}", a.join(" ")).unwrap(); if a.first().is_some_and(|x| x == "status") { println!("{{\\"layout\\":\\"kit\\"}}") } }`);
  await mkdir(home, { recursive: true });
  const built = Bun.spawnSync(["rustc", join(dir, "stub.rs"), "-o", join(dir, "bin", "herdr-app.exe")]);
  if (built.exitCode) throw new Error(built.stderr.toString());

  r = await piped();
  ok(r.code && r.all.includes("Open it once"), "a Herdr nobody opened yet is told apart", r.all);
  ok(!await exists(bin), "and nothing is left of that");

  const b = (id: string) => ({ id, type: "block" });
  await Bun.write(join(app, "layouts", "main.json"), JSON.stringify({ id: "root", type: "row", options: { sidebar_button: {}, pane_gaps: {} }, children: [{ id: "sidebar", type: "column", children: ["sidebar-top", "sidebar-lists", "sidebar-footer"].map(b) }, b("tabs"), { id: "sheet", type: "row", children: [b("main"), { id: "panel", type: "column", children: [{ id: "panel-body", type: "stack", children: [b("files"), b("changes")] }] }] }] }));
  const mine = { global: { "ctrl-k": "palette.open" }, "layout:kit": { "ctrl-shift-j": "mine" } };
  await Bun.write(join(app, "keys.json"), JSON.stringify(mine));
  r = await piped();
  ok(!r.code && r.all.includes("is installed"), "it installs", r.all);
  ok(kitd("--version").stdout.toString().startsWith("herdr-kitd "), "the engine runs");
  ok(await exists(join(app, "mods", "kit", "main.js")) && await exists(join(app, "layouts", "kit.json")), "the mod and the layout are in place");
  const keys = await json(join(app, "keys.json"));
  ok(keys["layout:kit"]["ctrl-shift-j"] === "mine" && keys["layout:kit"]["ctrl-shift-n"] === "kit.new" && keys.global["ctrl-k"], "keys of the person stay");
  ok((await Bun.file(join(home, "called")).text()).startsWith("check "), "Herdr has looked at the mod first");

  const ensure = () => JSON.parse(kitd("ensure").stdout.toString()).pid as number;
  const pid = ensure();
  await Bun.write(join(app, "mods", "kit", "old.js"), "");
  r = await piped({ HERDR_KIT_VERSION: "v9.9.9" });
  ok(!r.code && !await exists(join(app, "mods", "kit", "old.js")), "once more over itself, a version by its number: what is gone from the mod goes", r.all);
  ok(ensure() === pid, "the same engine isn't restarted");
  // Another engine takes the place of one that runs.
  await copyFile(join(target, "release", "herdr-kitd.exe"), join(dir, "newer.exe"));
  await appendFile(join(dir, "newer.exe"), "x");
  const packed = Bun.spawnSync([shell, "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(repo, ".github", "pack.ps1"), join(dir, "newer.exe"), join(releases, "download/v9.9.8")]);
  if (packed.exitCode) throw new Error(packed.stderr.toString());
  r = await piped({ HERDR_KIT_VERSION: "9.9.8" });
  ok(!r.code && ensure() !== pid && Bun.file(bin).size === Bun.file(join(dir, "newer.exe")).size, "a newer engine takes the place of one that runs", r.all);
  await copyFile(join(releases, "latest/download", "SHA256SUMS"), join(dir, "sums"));
  r = await ps(`& ([scriptblock]::Create((Get-Content -Raw -LiteralPath ${quoted(join(repo, "install.ps1"))}))) -Version 9.9.9 -Now; exit $LASTEXITCODE`);
  ok(!r.code, "with words of its own as a script block", r.all);

  await Bun.write(join(releases, "latest/download", "SHA256SUMS"), `${"0".repeat(64)}  herdr-kit-windows-x64.zip\n`);
  r = await piped();
  ok(r.code && r.last.includes("checksum"), "a wrong checksum stops it", r.all);
  r = await piped({ HERDR_KIT_VERSION: "1.2.3" });
  ok(r.code && r.last.includes("download"), "so does a version that doesn't exist", r.all);
  r = await piped({ HERDR_KIT_RELEASES: "http://127.0.0.1:1" });
  ok(r.code && r.last.includes("download"), "and no network", r.all);
  await copyFile(join(dir, "sums"), join(releases, "latest/download", "SHA256SUMS"));
  const script = await Bun.file(join(repo, "install.ps1")).text();
  await Bun.write(join(dir, "half.ps1"), script.slice(0, -60));
  r = await piped({}, join(dir, "half.ps1"));
  ok(!r.all.includes("Downloading"), "half a script does nothing", r.all);
  // As a file that is not in a clone it downloads, and ends with a code.
  await copyFile(join(repo, "install.ps1"), join(dir, "install.ps1"));
  r = await ps(`Set-ExecutionPolicy -Scope Process Bypass -Force; & ${quoted(join(dir, "install.ps1"))}; exit $LASTEXITCODE`, { PSModulePath: "" });
  ok(!r.code && r.all.includes("is installed"), "as a file too", r.all);
  r = await ps(`Set-ExecutionPolicy -Scope Process Bypass -Force; & ${quoted(join(dir, "install.ps1"))} -Version 1.2.3; exit $LASTEXITCODE`, { PSModulePath: "" });
  ok(r.code === 1, "which fails with a code", r.all);
  r = await ps(`$before = [Net.ServicePointManager]::SecurityProtocol; Get-Content -Raw -LiteralPath ${quoted(join(repo, "install.ps1"))} | Invoke-Expression; "same=$($before -eq [Net.ServicePointManager]::SecurityProtocol) pref=$ErrorActionPreference"`);
  ok(r.last === "same=True pref=Continue", "the session is left as it was", r.all);

  const gone = kitd("remove");
  ok(!gone.exitCode && !await exists(bin) && !await exists(join(app, "mods", "kit")) && !await exists(join(app, "layouts", "kit.json")), "it goes", gone.stderr.toString());
  ok(Bun.deepEquals(await json(join(app, "keys.json")), { global: mine.global }) && await exists(join(app, "layouts", "main.json")), "and leaves Herdr as it was");
  ok(!(await readdir(temp)).some(x => x.startsWith("herdr-kit-") && !x.startsWith("herdr-kit-test")), "nothing is left in the temporary folder", (await readdir(temp)).join());
} finally {
  if (await exists(bin)) kitd("stop");
  server.stop(true);
  await Bun.sleep(1000);
  await rm(dir, { recursive: true, force: true }).catch(e => console.log("left behind:", e.message));
}
console.log(bad ? `${bad} failed` : "all good");
process.exit(bad ? 1 : 0);
