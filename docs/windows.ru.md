# Windows

[English](windows.md) · Русский

herdr-kit работает в Windows нативно: движок — программа Windows, агенты — те, что стоят в самой Windows. Без WSL. Нужны Windows 11 или 10 на x86-64 (на ARM только Windows 11, через эмуляцию, не пробовали).

## Установить

1. **Herdr.** В обычном PowerShell, потом откройте его один раз:

   ```powershell
   irm https://releases.herdr.dev/app/install.ps1 | iex
   ```

2. **Агент.** Поставьте в Windows Claude Code или [другого](../README.ru.md#агенты) и войдите в аккаунт.
3. **herdr-kit.** При открытом окне Herdr:

   ```powershell
   irm https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.ps1 | iex
   & "$env:LOCALAPPDATA\Programs\herdr-app\herdr-app.exe" do layout.switch --name kit    # обратно: --name main
   ```

Та же строка обновляет. Удалить: `& "$env:USERPROFILE\.local\bin\herdr-kitd.exe" remove`. Все шаги с проверками: [INSTALL.ru.md](../INSTALL.ru.md).

## Что отличается

- Справа вверху обычные кнопки окна.
- **Клавиши** — на Ctrl и Ctrl+Shift: Ctrl+1 … Ctrl+9, Ctrl+Shift+N, Ctrl+Shift+W. Все показывает Ctrl+?, они есть и в [руководстве](guide.ru.md#клавиши).
- **Пути** показаны с прямыми косыми чертами: `C:/work/shop`.
- **Терминал справа** — PowerShell, и «Войти» тоже открывается в PowerShell.
- **Агенты продолжают работать**, когда Herdr закрыт. Перезагрузка компьютера их остановит; треды и сессии останутся.

## Что не работает

- **Живые веб-страницы и видео справа.** HTML-файлы показываются текстом; сайты и видео открываются вашими программами.
- **Большинство пунктов «Поставить <агента>».** Они запускают Unix-установщик агента. Поставьте агента так, как пишут его авторы для Windows.
- **Пробовали только Claude Code.** Codex и другие агенты нативно в Windows не запускались.
- **Папка, набранная в другом регистре букв**, считается другим проектом.
- **Программа не подписана**, антивирус может о ней спросить.
- **После обновления или удаления** в `.local\bin` может остаться файл `herdr-kitd.<число>.old`.

## Если что-то не так

| Что видно | Что делать |
| --- | --- |
| `The Herdr desktop app isn't installed` | шаг 1; Herdr должен стоять у того же пользователя Windows |
| Список пишет, что движок не запустился | последние строки `%USERPROFILE%\.local\state\herdr-kit\daemon.log` |
| После обновления окно пустое или старое | закройте Herdr и откройте снова |

Остальное — в [общей таблице](../INSTALL.ru.md#если-что-то-не-так).

## Вместо этого через WSL

Если ваши агенты и проекты живут в Linux, держите kit там, как в оригинальном herdr-kit:

1. В PowerShell от имени администратора `wsl --install -d Ubuntu-24.04`, откройте Ubuntu один раз и создайте пользователя.
2. В Herdr зайдите в Settings → Machines, выберите свой Linux и дайте Herdr закончить настройку там.
3. В терминале этого Linux поставьте агента, затем herdr-kit:

   ```sh
   curl -fsSL https://raw.githubusercontent.com/wwLinuxx/herdr-kit-wwlinux/main/install.sh | sh
   herdr-app.exe do layout.switch --name kit    # обратно: --name main
   ```

Удалить: `~/.local/bin/herdr-kitd remove`, в Linux. Держите проекты в Linux, на `/mnt/c` git и поиск медленные. `wsl --shutdown` останавливает агентов.

| Что видно | Что делать |
| --- | --- |
| `Herdr doesn't work with this Linux yet` | шаг 2: выберите этот Linux в Settings → Machines |
| `Herdr works with …, and this is …` | у вас несколько Linux: повторите шаг 3 в том, который называет Herdr |
| Окно не соединяется с движком | в `%USERPROFILE%\.wslconfig` не должно быть `localhostForwarding=false` |

## Что проверено

Нативно: один компьютер с Windows 11 x64 и Claude Code. Там прошли тесты движка, тест установщика и короткие чаты; в окне видели рабочими боковую панель, лимиты, терминалы и терминал справа. Карточки разрешений, продолжение старой сессии, выбор файлов, «Показать в Проводнике» и картинки из буфера руками не пробовали: о том, что встретите, напишите в [задаче](https://github.com/wwLinuxx/herdr-kit-wwlinux/issues/new/choose). У пути через WSL есть [автоматическая проверка](../tests/windows.ps1), её запускают вручную.
