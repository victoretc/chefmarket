# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: mobile/menu.spec.ts >> Мобильное меню >> «Изменить состав» открывает выбор блюд
- Location: tests/mobile/menu.spec.ts:47:2

# Error details

```
Error: browserType.launch: Target page, context or browser has been closed
Browser logs:

<launching> /home/runner/.cache/ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window --blink-settings=imagesEnabled=false --disable-remote-fonts --host-resolver-rules=MAP mindbox.ru 127.0.0.1, MAP *.mindbox.ru 127.0.0.1, MAP mc.yandex.ru 127.0.0.1, MAP googletagmanager.com 127.0.0.1, MAP translate.google.com 127.0.0.1
<launched> pid=7827
[pid=7827][err] Cannot parse arguments: Unknown option --blink-settings=imagesEnabled=false
Call log:
  - <launching> /home/runner/.cache/ms-playwright/webkit-2388/pw_run.sh --inspector-pipe --headless --no-startup-window --blink-settings=imagesEnabled=false --disable-remote-fonts --host-resolver-rules=MAP mindbox.ru 127.0.0.1, MAP *.mindbox.ru 127.0.0.1, MAP mc.yandex.ru 127.0.0.1, MAP googletagmanager.com 127.0.0.1, MAP translate.google.com 127.0.0.1
  - <launched> pid=7827
  - [pid=7827][err] Cannot parse arguments: Unknown option --blink-settings=imagesEnabled=false
  - [pid=7827] <gracefully close start>
  - [pid=7827] <kill>
  - [pid=7827] <will force kill>
  - [pid=7827] <process did exit: exitCode=1, signal=null>
  - [pid=7827] starting temporary directories cleanup
  - [pid=7827] finished temporary directories cleanup
  - [pid=7827] <gracefully close end>

```