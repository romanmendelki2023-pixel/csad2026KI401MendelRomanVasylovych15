# Архітектура проєкту

## 1. Проблеми, які вирішує агент

Агент `build-engineer` автоматизує початкове створення та перевірку невеликого JavaScript/npm-проєкту. Він допомагає уникнути ручних помилок під час налаштування структури файлів, npm scripts, збірки, Jest-тестів і CI для Windows, Linux та macOS. Агент перевіряє результат і повідомляє про помилки, не оголошуючи успіх, якщо критерії не виконані.

## 2. Skills і їхня відповідальність

| Skill | Відповідальність |
|---|---|
| `project-scaffold` — `.github/skills/project-scaffold/SKILL.md` | Створює базові `src/hello.js` і `src/add.js`, а також порожні каталоги `tests/` і `docs/`; створює README лише якщо його немає. |
| `build-and-test` — `.github/skills/build-and-test/SKILL.md` | Налаштовує `package.json`, Jest, тест `BasicAddition`, кросплатформний скрипт збірки, lock-файл і локальні CI-скрипти. |
| `github-actions` — `.github/skills/github-actions/SKILL.md` | Описує workflow GitHub Actions із matrix для Windows, Linux і macOS, запуском локальних CI-скриптів та завантаженням збірки як artifact. |

## 3. Commands, доступні користувачу

Commands визначені файлами prompt у `.github/prompts/`:

| Command | Призначення |
|---|---|
| `/git-init` | Перевіряє Git-репозиторій і створює або доповнює `.gitignore`. |
| `/create-project` | Створює базову структуру JavaScript-проєкту за skill `project-scaffold`. |
| `/create-build` | Налаштовує npm, збірку, Jest і CI-скрипти за skill `build-and-test`. |
| `/create-actions` | Створює GitHub Actions workflow за skill `github-actions`. |
| `/check` | У режимі лише читання перевіряє інструкції, файли, тести, збірку та CI й видає статус `PASSED` або `FAILED`. |
| `/init` | Послідовно запускає всі попередні кроки й завершує роботу лише після успішного `check`. |

## 4. Передавання даних між етапами

Потік конфігурації та артефактів:

```text
project_name=hello
        |
        v
project-scaffold -> src/hello.js + src/add.js
        |
        v
build-and-test -> package.json + scripts/build.js
        |                     |
        |                     +-> dist/hello.js + dist/add.js
        v
ci.sh / ci.bat -> встановлення залежностей -> Jest -> збірка
        |
        v
ci.yml -> вибирає ci.sh або ci.bat залежно від ОС
        |
        v
artifact: dist/
```

`project_name=hello` визначає назву початкового прикладу. Skill `project-scaffold` використовує її для структури та точки входу `src/hello.js`, яка імпортує `add` з `src/add.js`. Далі `build-and-test` визначає npm scripts у `package.json`, зокрема запуск `src/hello.js`, Jest і `scripts/build.js`. Скрипт збірки через Node.js-модулі `fs` і `path` копіює обидва вихідні файли до `dist/`.

`ci.sh` і `ci.bat` виконують встановлення залежностей, тести та збірку відповідним для платформи способом. `ci.yml` задає тригери й matrix операційних систем, викликає відповідний CI-скрипт і завантажує `dist/` як artifact. Команди npm і логіка збірки не дублюються у workflow.

## 5. Обробка помилок оркестратором `init`

Оркестратор виконує prompt-файли суворо послідовно: `git-init`, `create-project`, `create-build`, `create-actions`, `check`. Після кожного кроку він перевіряє результат і фіксує статус та перелік змінених файлів. Якщо крок завершується помилкою, оркестратор зупиняється, повідомляє номер кроку, причину й рекомендовану дію; решта кроків отримують статус `NOT RUN`. Загальний успіх не оголошується, доки `check` явно не поверне `PASSED`.

## 6. Відповідність файлів ролям

| Роль | Розташування | Призначення |
|---|---|---|
| Agent | `.github/agents/` | Manifest агента `build-engineer` з роллю, інструментами та правилами роботи. |
| Skills | `.github/skills/` | `SKILL.md` для scaffold, збірки й тестування та GitHub Actions. |
| Commands | `.github/prompts/` | Prompt-файли команд `git-init`, `create-project`, `create-build`, `create-actions`, `check` та `init`. |

## 7. Формат VS Code Copilot

Проєкт використовує формат налаштувань VS Code Copilot: custom agent у `.github/agents/`, prompt files у `.github/prompts/` та agent skills у `.github/skills/`. Оркестратор `init` координує prompt files, а skills містять спеціалізовані інструкції для кожного етапу.