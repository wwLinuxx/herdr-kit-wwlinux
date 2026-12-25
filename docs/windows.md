# Windows

English · [Русский](windows.ru.md)

herdr-kit runs on Windows natively: the engine is a Windows program, your agents are the ones installed in Windows. No WSL. You need Windows 11 or 10 on x86-64 (on ARM only Windows 11, by emulation, not tried).

## Install

1. **Herdr.** In an ordinary PowerShell, then open it once:

   ```powershell
   irm https://releases.herdr.dev/app/install.ps1 | iex
   ```

2. **An agent.** Install Claude Code or [another one](../README.md#agents) in Windows and log in.
3. **herdr-kit.** With the Herdr window open:

   ```powershell
   irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
   & "$env:LOCALAPPDATA\Programs\herdr-app\herdr-app.exe" do layout.switch --name kit    # back: --name main
   ```

The same line updates. To remove it: `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe" remove`. All steps with checks: [INSTALL.md](../INSTALL.md).

## What is different

- The top right corner has the standard window controls.
- **Keys** are on Ctrl and Ctrl+Shift: Ctrl+1 … Ctrl+9, Ctrl+Shift+N, Ctrl+Shift+W. Ctrl+? shows them all, the [guide](guide.md#keys) too.
- **Paths** are shown with forward slashes: `C:/work/shop`.
- **The terminal on the right** is PowerShell, and "Log in" opens in PowerShell too.
- **The agents go on** when you close Herdr. A restart of the computer stops them; the threads and sessions stay.

## What does not work

- **Live web and video pages on the right.** HTML files show their text; sites and videos open in your own programs.
- **Most "Install <agent>" items.** They run the Unix installer of the agent. Install the agent the way its makers say for Windows.
- **Only Claude Code has been tried.** Codex and the other agents have not been run natively on Windows.
- **A folder typed with another case of letters** counts as another project.
- **The program is not signed**, an antivirus may ask about it.
- **After an update or removal** a file `herdr-kitd.<number>.old` may stay in `.local\bin`.

## When something is wrong

| What you see | What to do |
| --- | --- |
| `The Herdr desktop app isn't installed` | step 1; Herdr has to be installed for the same Windows user |
| The list says that the engine didn't start | the last lines of `%USERPROFILE%\.local\state\herdr-kit\daemon.log` |
| The window looks empty or old after an update | close Herdr and open it again |

Everything else is in the [common table](../INSTALL.md#when-something-is-wrong).

## With WSL instead

If your agents and projects live in Linux, keep the kit there, as the original herdr-kit does:

1. In PowerShell as administrator `wsl --install -d Ubuntu-24.04`, open Ubuntu once and make a user.
2. In Herdr go to Settings → Machines, choose your Linux and let Herdr finish its setup there.
3. In the terminal of that Linux install an agent, then herdr-kit:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.sh | sh
   herdr-app.exe do layout.switch --name kit    # back: --name main
   ```

To remove it: `~/.local/bin/herdr-kitd remove`, in the Linux. Keep projects in the Linux, on `/mnt/c` git and search are slow. `wsl --shutdown` stops the agents.

| What you see | What to do |
| --- | --- |
| `Herdr doesn't work with this Linux yet` | step 2: choose this Linux in Settings → Machines |
| `Herdr works with …, and this is …` | you have several Linuxes: repeat step 3 in the one Herdr names |
| The window doesn't connect to the engine | in `%USERPROFILE%\.wslconfig` there must be no `localhostForwarding=false` |

## What has been checked

Natively: one Windows 11 x64 computer with Claude Code. The engine's tests, the installer's test and short chats passed there; in the window the sidebar, the limits, the terminals and the terminal on the right were seen to work. Permission cards, resuming an old session, the file pickers, "Show in Explorer" and pictures from the clipboard have not been tried by hand: write what you meet in an [issue](https://github.com/wwLinuxx/herdr-kit-wwlinux/issues/new/choose). The WSL way has an [automatic check](../tests/windows.ps1), started by hand.
