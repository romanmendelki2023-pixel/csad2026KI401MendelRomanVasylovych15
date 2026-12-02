---
name: github-actions
description: Застосовуй для створення та перевірки GitHub Actions workflow з кросплатформним запуском на Linux, Windows і macOS.
---

# GitHub Actions

Створи мінімальний GitHub Actions workflow, що запускає наявні локальні CI-скрипти для кожної цільової ОС і зберігає зібраний каталог як artifact.

## Вхід

- `ci.sh` і `ci.bat` — наявні локальні CI-скрипти в корені репозиторію; перевір їхню наявність перед створенням workflow.
- Гілки для `push` і `pull_request`: `develop` та `master`.
- Цільові runners: `ubuntu-latest`, `windows-latest` і `macos-latest`.
- Версія Node.js: `20`.
- Локальні CI-скрипти збирають каталог `dist/`, який workflow має завантажити як artifact.

## Вихід

Створи `.github/workflows/ci.yml` з такими вимогами:

- Тригери `push` і `pull_request` лише для гілок `develop` та `master`.
- Одна job зі стратегією matrix:
  - `fail-fast: false`
  - `os: [ubuntu-latest, windows-latest, macos-latest]`
- Кроки:
  1. Checkout за допомогою `actions/checkout@v4`.
  2. Налаштування Node.js за допомогою `actions/setup-node@v4` і `node-version: "20"`.
  3. На Windows — запуск `ci.bat` із `shell: cmd`.
  4. На Linux і macOS — запуск `./ci.sh` із `shell: bash`.
  5. Завантаження `dist/` за допомогою `actions/upload-artifact@v4`, з `name: hello-${{ matrix.os }}` і `if-no-files-found: error`.

Кроки запуску мають викликати лише відповідний скрипт `ci.sh` або `ci.bat`. Не запускай `npm`, `node` чи `jest` безпосередньо в `run` кроках workflow. Не додавай секрети, credentials або їхні посилання у workflow.

Приклад workflow:

```yaml
name: CI
'on':
  push:
    branches: [develop, master]
  pull_request:
    branches: [develop, master]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Run CI script on Windows
        if: runner.os == 'Windows'
        shell: cmd
        run: ci.bat
      - name: Run CI script on Linux and macOS
        if: runner.os != 'Windows'
        shell: bash
        run: ./ci.sh
      - uses: actions/upload-artifact@v4
        with:
          name: hello-${{ matrix.os }}
          path: dist/
          if-no-files-found: error
```

## Перевірки

Перевір саме `.github/workflows/ci.yml`:

1. Переконайся, що YAML валідний. Використай встановлений `actionlint`, якщо він доступний; інакше спробуй:

   ```sh
   python -c "import yaml; yaml.safe_load(open('.github/workflows/ci.yml', encoding='utf-8'))"
   ```

   Якщо потрібний валідатор недоступний, повідом про це й не заявляй, що YAML-перевірку пройдено.
2. Переконайся, що matrix містить усі три значення: `ubuntu-latest`, `windows-latest`, `macos-latest`.
3. Переглянь усі `run` кроки: вони мають містити тільки запуск `ci.bat` або `./ci.sh`, без прямих команд npm, node чи jest.
4. Переконайся, що у файлі немає слів `token`, `password` або `secret` без урахування регістру.
5. Переконайся, що крок artifact використовує `actions/upload-artifact@v4`, унікальне ім'я `hello-${{ matrix.os }}`, шлях `dist/` і `if-no-files-found: error`.

## Типова помилка

Якщо `ci.sh` не має права на виконання, Unix-подібні runners не зможуть виконати `./ci.sh`. Перевір і встанови executable-біт у Git index командою:

```sh
git update-index --chmod=+x ci.sh
```

Після виправлення перевір workflow повторно; не приховуй помилку виконання скрипту.

## Приклад входу та очікуваного результату

Вхід:

```text
ci.sh і ci.bat уже створені в корені репозиторію
потрібні перевірки на develop та master
```

Очікуваний результат:

```text
.github/workflows/ci.yml — валідний workflow
push і pull_request запускаються для develop та master
matrix: ubuntu-latest, windows-latest, macos-latest
Windows запускає ci.bat; Linux і macOS запускають ./ci.sh
dist/ завантажується як hello-${{ matrix.os }}; відсутній artifact є помилкою
```
