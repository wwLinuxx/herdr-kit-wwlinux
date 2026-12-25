# Установка herdr-kit с агентом

[English](INSTALL.md) · Русский

Для агента, который ставит, обновляет или удаляет herdr-kit на компьютере пользователя. Читать пользователю — [руководство](docs/guide.ru.md).

Один документ на три системы. Выясни, на какой ты, и иди **только по её ветке**:

- **Windows**: нативно, без WSL. Команды — PowerShell. Если твоя оболочка другая (Git Bash, cmd), запускай каждую через `powershell.exe -NoProfile -Command "…"`.
- **macOS** (Apple Silicon) и **Linux** (x86-64, ARM64): команды для Unix-оболочки.
- Herdr в Windows, который уже держит агентов в WSL (`"wsl"` не пустой в `%USERPROFILE%\.config\herdr-app\settings.json`): это [путь через WSL](docs/windows.ru.md#вместо-этого-через-wsl), а не ветка Windows.

В командах ниже `herdr-app` и `herdr-kitd` означают:

| | Windows (PowerShell) | macOS, Linux |
| --- | --- | --- |
| `herdr-app` | `& "$env:LOCALAPPDATA\Programs\herdr-app\herdr-app.exe"` | `herdr-app` |
| `herdr-kitd` | `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe"` | `~/.local/bin/herdr-kitd` |

## Установить

1. **Осмотрись.** Выполни `herdr-app --version` и `herdr-kitd --version`. На macOS и Linux ещё `uname -sm`.
   - `herdr-kitd` отвечает: herdr-kit уже стоит, переходи к «Обновить».
   - Windows на x64: продолжай. На ARM ставится сборка x64, и Windows 11 выполняет её через эмуляцию, этого никто не пробовал: сначала скажи пользователю.
   - macOS на Apple Silicon или Linux на x86-64 либо ARM64: продолжай. Для Mac на Intel нужна [сборка из исходников](CONTRIBUTING.ru.md#сборка).
   - `herdr-app` не найден. Поищи ещё: на macOS и Linux `~/.local/bin/herdr-app`, `~/Applications/Herdr.app`, `/Applications/Herdr.app`. Нигде нет: предложи поставить приложение Herdr по его собственной инструкции и дождись согласия. Windows: `irm https://releases.herdr.dev/app/install.ps1 | iex`. macOS и Linux: <https://github.com/herdrdev/herdr-app#install>.
2. **Herdr хоть раз открывали.** Есть файл `.config/herdr-app/layouts/main.json` в домашней папке пользователя. Иначе попроси открыть Herdr или открой сам с согласия.
3. **Скажи, что изменится, и получи согласие.** Программа `.local/bin/herdr-kitd` (в Windows `herdr-kitd.exe`); в `.config/herdr-app` — папка `mods/kit`, файл `layouts/kit.json` и разделы `layout:kit` и `mod:kit` в `keys.json`; состояние в `.local/state/herdr-kit`. Всё в домашней папке пользователя. Настройки вида кита сам Herdr хранит в своём `shared.json`. Обычное окно Herdr и клавиши пользователя остаются. Права администратора не нужны; PATH, реестр и политика выполнения не меняются. Если на просьбу установить herdr-kit уже увидели такой список, это и есть согласие.
4. **Поставь.** Скрипт сверяет скачанное с контрольной суммой, а Herdr пробно загружает мод до того, как что-то изменится.

   Windows:

   ```powershell
   irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
   ```

   macOS и Linux:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.sh | sh
   ```

   Если он остановился, последняя строка говорит почему и что делать. В Windows читай эту строку, а не код выхода.
5. **Включи** при открытом окне Herdr: `herdr-app do layout.switch --name kit`. Вернуть обычное окно: то же с `--name main`.
6. **Проверь.** Установка закончена, когда верно и то и другое:
   - `herdr-app status` показывает `"layout": "kit"` и пустой `errors`;
   - движок отвечает. Вывод не показывай: в нём секретный токен. Windows: `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe" ensure > $null; if ($LASTEXITCODE -eq 0) { 'ok' }`. macOS и Linux: `~/.local/bin/herdr-kitd ensure >/dev/null && echo ok`.
7. **Позаботься об агенте.** Чату нужен хотя бы один: `claude`, `codex`, `opencode`, `kimi` или другой из [списка](README.ru.md#агенты). Нет ни одного — спроси, какой нужен, и поставь, как пишут его авторы; на macOS и Linux это умеет и кнопка «Поставить агента» в окне. Входит в аккаунт сам пользователь.
8. **Передай.** Скажи пользователю:
   - только что поставленный Herdr встречает окном «Welcome», его можно закрыть;
   - ⌘N, на Linux и Windows Ctrl+Shift+N, начинает тред, ⌘/ или Ctrl+? показывает все клавиши;
   - окно говорит на языке системы, другой выбирает `herdr-kitd lang en` или `ru`;
   - кнопка со щитом под полем задаёт, что агент делает без спроса;
   - руководство: <https://github.com/wwLinuxx/herdr-kit-wwlinux/blob/main/docs/guide.ru.md>;
   - в Windows — [что там не работает](docs/windows.ru.md#что-не-работает).

## Обновить

1. Сравни `herdr-kitd --version` с [последним выпуском](https://github.com/wwLinuxx/herdr-kit-wwlinux/releases/latest). Совпадают — скажи об этом и остановись. Иначе расскажи, что нового.
2. Выполни ту же строку, что при установке. Треды, размеры и клавиши останутся.
3. Новый движок перезапускается и прервал бы работающих агентов, поэтому скрипт называет их и останавливается. Дождись их. Поставить всё равно — только если пользователь согласился потерять эти ответы: в Windows `$env:HERDR_KIT_NOW = '1'` перед строкой, на macOS и Linux `| sh -s -- --now`. Если ты сам работаешь в чате Herdr, занятый — это ты: дай пользователю строку, чтобы он выполнил её в своём терминале.
4. Проверь, как в шаге 6 установки.

Точная версия, в том числе старая: в Windows `$env:HERDR_KIT_VERSION = '0.7.0-wwlinux.1'` перед строкой, на macOS и Linux `| sh -s -- --version 0.7.0-wwlinux.1`.

## Удалить

```sh
herdr-kitd remove          # список тредов остаётся на будущее
herdr-kitd remove --all    # забывает и его
```

Уточни, что имеется в виду. Несколько настроек вида остаются в `shared.json` самого Herdr, без herdr-kit они ничего не делают. `--all` удаляет и то, что herdr-kit сохранил из чатов с агентами кроме Claude Code и Codex; сессии самих агентов остаются у них. В Windows в `.local\bin` может остаться файл `herdr-kitd.<число>.old`: удали его.

## Если что-то не так

| Что видно | Что делать |
| --- | --- |
| `herdr-app: command not found` или «не распознано» после установки Herdr | вызывай по полному пути, см. таблицу в начале |
| `Herdr's main layout has no block …` | этот Herdr новее или старее, чем знает herdr-kit. Обнови оба; не помогло — [заведи задачу](https://github.com/wwLinuxx/herdr-kit-wwlinux/issues/new/choose) с согласия пользователя |
| `errors` в `herdr-app status` | выполни строку установки ещё раз и снова посмотри на `errors` |
| Список или чат пишет, что движок не запустился | последние строки `.local/state/herdr-kit/daemon.log` |
| Агента нет в меню моделей | его команда должна быть в `PATH` или там, куда его ставит установщик агента; после установки открой меню заново |
| HTML-файлы не открываются справа (macOS, Linux) | для них нужен Chrome, Edge, Brave или Chromium |
| Windows: `irm` не может создать защищённый канал | сначала выполни `[Net.ServicePointManager]::SecurityProtocol = 'Tls12'` в том же окне |
| Windows: антивирус останавливает `herdr-kitd.exe` | программа не подписана. Решает пользователь; сам антивирус не выключай |
