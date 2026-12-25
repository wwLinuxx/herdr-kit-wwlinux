import { expect, test } from "bun:test";
import { target } from "../herdr/mods/kit/markdown.js";
import { drive, isAbs, posix } from "../herdr/mods/kit/paths.js";
import { runs } from "../herdr/mods/kit/slots.js";
import { fullOf, leads, place, resolve, within } from "../herdr/mods/kit/talk.js";

test("paths of Windows are written one way, others stay", () => {
  expect(posix("c:\\Users\\a b\\x.js")).toBe("C:/Users/a b/x.js");
  expect(posix("\\\\?\\C:\\x")).toBe("C:/x");
  expect([posix("/a\\b"), posix("a\\b"), posix(null as any), posix("https://x")]).toEqual(["/a\\b", "a\\b", null, "https://x"]);
  expect([drive("C:/a"), drive("/a"), isAbs("C:/a"), isAbs("/a"), isAbs("a/b")]).toEqual([true, false, true, true, false]);
});

test("a drive is where a path begins, not a scheme", () => {
  expect(resolve("C:/w/app", "src/../a.js")).toBe("C:/w/app/a.js");
  expect(resolve("C:/w/app", "D:\\x\\a.js")).toBe("D:/x/a.js");
  expect(resolve("", "C:/a")).toBe("C:/a");
  expect(within("C:/w", fullOf("C:/w", "C:/w/a.js"))).toBe("a.js");
  expect(leads("C:\\w\\a.js:12")).toEqual({ path: "C:/w/a.js", line: 12 });
  expect(place("file:///C:/w/a%20b.md")).toEqual({ path: "C:/w/a b.md", line: null });
  expect(place("src\\a.js#L3")).toEqual({ path: "src/a.js", line: 3 });
  expect(leads("vscode://file/c:/w/a.js:2")).toEqual({ path: "C:/w/a.js", line: 2 });
  expect(target("C:/w", "docs", "C:/w/src/a.js")).toEqual({ path: "src/a.js" });
  expect(target("C:/w", "docs", "a.md")).toEqual({ path: "docs/a.md" });
});

test("a terminal of the panel has a shell of its system", () => {
  expect(runs(1, "C:/w", "C:/w")).toContain("cmd.exe");
  expect(runs(1, "/w", "/w")).toContain("/bin/sh");
});
