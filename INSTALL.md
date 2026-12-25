# Installing herdr-kit with an agent

English · [Русский](INSTALL.ru.md)

For the agent that installs, updates or removes herdr-kit on the user's computer. The user reads the [guide](docs/guide.md).

One document for three systems. Find out which one you are on and follow **only its branch**:

- **Windows**: native, without WSL. The commands are PowerShell. If your shell is another one (Git Bash, cmd), run each through `powershell.exe -NoProfile -Command "…"`.
- **macOS** (Apple Silicon) and **Linux** (x86-64, ARM64): the commands are for a Unix shell.
- Herdr on Windows that already keeps its agents in WSL (`"wsl"` is not empty in `%USERPROFILE%\.config\herdr-app\settings.json`): that is the [WSL way](docs/windows.md#with-wsl-instead), not the Windows branch.

In the tables of commands below, `herdr-app` and `herdr-kitd` stand for:

| | Windows (PowerShell) | macOS, Linux |
| --- | --- | --- |
| `herdr-app` | `& "$env:LOCALAPPDATA\Programs\herdr-app\herdr-app.exe"` | `herdr-app` |
| `herdr-kitd` | `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe"` | `~/.local/bin/herdr-kitd` |

## Install

1. **Look.** Run `herdr-app --version` and `herdr-kitd --version`. On macOS and Linux also `uname -sm`.
   - `herdr-kitd` answers: herdr-kit is here already, go to "Update".
   - Windows on x64: go on. On ARM the x64 build is installed and Windows 11 runs it by emulation, nobody has tried that: tell the user first.
   - macOS on Apple Silicon or Linux on x86-64 or ARM64: go on. An Intel Mac needs [a build from the source](CONTRIBUTING.md#building).
   - `herdr-app` is missing. Look further: on macOS and Linux `~/.local/bin/herdr-app`, `~/Applications/Herdr.app`, `/Applications/Herdr.app`. None there: offer to install the Herdr app from its own instructions and wait for a yes. Windows: `irm https://releases.herdr.dev/app/install.ps1 | iex`. macOS and Linux: <https://github.com/herdrdev/herdr-app#install>.
2. **Herdr has been opened once.** The file `.config/herdr-app/layouts/main.json` in the user's home folder is there. Otherwise ask the user to open Herdr, or open it with their consent.
3. **Say what will change and get a yes.** A program at `.local/bin/herdr-kitd` (`herdr-kitd.exe` on Windows); in `.config/herdr-app` the folder `mods/kit`, the file `layouts/kit.json` and the sections `layout:kit` and `mod:kit` of `keys.json`; the state in `.local/state/herdr-kit`. All in the user's home folder. Herdr itself keeps the kit's view settings in its `shared.json`. Herdr's own window and the user's keys stay. No administrator rights; PATH, the registry and the execution policy are not touched. A request to install herdr-kit that already followed such a list is the yes.
4. **Install.** The script checks the download against its checksum and Herdr loads the mod for a trial before anything is changed.

   Windows:

   ```powershell
   irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
   ```

   macOS and Linux:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.sh | sh
   ```

   When it stops, its last line says why and what to do. On Windows read that line, not the exit code.
5. **Turn it on**, with the Herdr window open: `herdr-app do layout.switch --name kit`. Back to Herdr's own window: the same with `--name main`.
6. **Check.** The installation is done when both hold:
   - `herdr-app status` shows `"layout": "kit"` and an empty `errors`;
   - the engine answers. Keep the redirect: the output holds a secret token. Windows: `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe" ensure > $null; if ($LASTEXITCODE -eq 0) { 'ok' }`. macOS and Linux: `~/.local/bin/herdr-kitd ensure >/dev/null && echo ok`.
7. **See to an agent.** The chat needs at least one of `claude`, `codex`, `opencode`, `kimi` or another from the [list](README.md#agents). None there: ask which one the user wants and install it the way its makers say; on macOS and Linux the button "Install an agent" in the window does it too. Logging in is theirs to do.
8. **Hand it over.** Tell the user:
   - a Herdr that is new greets them with a "Welcome" dialog, which they can close;
   - ⌘N, on Linux and Windows Ctrl+Shift+N, begins a thread, ⌘/ or Ctrl+? lists the keys;
   - the window speaks the language of the system, `herdr-kitd lang en` or `ru` chooses another;
   - the button with a shield under the field sets what the agent may do without asking;
   - the guide is at <https://github.com/wwLinuxx/herdr-kit-wwlinux/blob/main/docs/guide.md>;
   - on Windows, [what doesn't work there](docs/windows.md#what-does-not-work).

## Update

1. Compare `herdr-kitd --version` with the [newest release](https://github.com/wwLinuxx/herdr-kit-wwlinux/releases/latest). The same: say so and stop. Otherwise tell the user what is new.
2. Run the line from "Install" again. Threads, sizes and keys stay.
3. The new engine restarts and would cut off agents at work, so the script names them and stops. Wait for them. To go ahead anyway, only after the user agreed to lose those turns: on Windows `$env:HERDR_KIT_NOW = '1'` before the line, on macOS and Linux `| sh -s -- --now`. When you yourself run in a chat of Herdr, the busy one is you: give the user the line for their own terminal.
4. Check as in step 6 of "Install".

An exact version, an older one too: on Windows `$env:HERDR_KIT_VERSION = '0.7.0-wwlinux.1'` before the line, on macOS and Linux `| sh -s -- --version 0.7.0-wwlinux.1`.

## Remove

```sh
herdr-kitd remove          # keeps the list of threads for another time
herdr-kitd remove --all    # forgets it too
```

Ask which one the user means. Herdr's own `shared.json` keeps a few view settings of the kit, they do nothing without it. `--all` also deletes what was said in chats of agents other than Claude Code and Codex as herdr-kit kept it; the sessions of the agents themselves stay with them. On Windows a file `herdr-kitd.<number>.old` may stay in `.local\bin`: delete it.

## When something is wrong

| What you see | What to do |
| --- | --- |
| `herdr-app: command not found` or "is not recognized" after installing Herdr | call it by its full path, see the table at the top |
| `Herdr's main layout has no block …` | this Herdr is newer or older than herdr-kit knows. Update both; if it stays, [open an issue](https://github.com/wwLinuxx/herdr-kit-wwlinux/issues/new/choose) with the user's consent |
| `errors` in `herdr-app status` | run the installation line again, then look at `errors` once more |
| The list or the chat says that the engine didn't start | the last lines of `.local/state/herdr-kit/daemon.log` |
| An agent is missing from the model menu | its command has to be in `PATH` or where its installer puts it; reopen the menu after installing |
| HTML files don't open on the right (macOS, Linux) | they need Chrome, Edge, Brave or Chromium on the computer |
| Windows: `irm` can't make a secure channel | run `[Net.ServicePointManager]::SecurityProtocol = 'Tls12'` first, in the same window |
| Windows: an antivirus stops `herdr-kitd.exe` | the program isn't signed. The user decides; never turn the antivirus off yourself |
