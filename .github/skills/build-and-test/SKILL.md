---
name: build-and-test
description: Застосовуй після створення src/hello.js і src/add.js, щоб налаштувати npm scripts, збірку, Jest та кросплатформні CI-скрипти.
---

# Build and Test

Налаштуй збірку, юніт-тести та локальні CI-скрипти для наявного JavaScript-проєкту. Не створюй заново й не змінюй без потреби файли вихідного коду.

## Вхід

- `src/hello.js` — наявна точка входу.
- `src/add.js` — наявний CommonJS-модуль, що експортує `add`.

Перед початком перевір наявність обох файлів. Якщо одного з них немає, зупинись і повідом, який саме файл відсутній.

## Вихід

Створи або налаштуй такі файли:

- `package.json`:
  - `name`: `hello`
  - `version`: `1.0.0`
  - `private`: `true`
  - scripts:
    - `start`: `node src/hello.js`
    - `build`: `node scripts/build.js`
    - `test`: `jest`
  - додай `jest` до `devDependencies`, встановивши його командою `npm install --save-dev jest`.
- `scripts/build.js` — кросплатформний скрипт Node.js, який через модулі `fs` і `path` створює `dist/` та копіює до нього `src/hello.js` і `src/add.js`. Не використовуй платформозалежні shell-команди для створення каталогу або копіювання.
- `tests/basic.test.js` — Jest-тест із назвою `BasicAddition`, який перевіряє `expect(add(2, 3)).toBe(5)`.
- `package-lock.json` — згенеруй командою `npm install` після налаштування `package.json`.
- `ci.sh` — Bash-скрипт із `set -euo pipefail`. Він має виконати `npm ci`, якщо існує `package-lock.json`, або `npm install`, якщо lock-файла немає; далі виконати `npm test` і `npm run build`.
- `ci.bat` — Windows batch-скрипт із тією самою логікою встановлення залежностей і запуску тестів та збірки. Кожну команду `npm` викликай через `call`. Після кожного виклику перевіряй `%errorlevel%` і негайно заверши скрипт із ненульовим кодом, якщо команда завершилась помилкою.

Приклад `scripts/build.js`:

```js
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const sourceDir = path.join(rootDir, 'src');
const outputDir = path.join(rootDir, 'dist');

fs.mkdirSync(outputDir, { recursive: true });

for (const file of ['hello.js', 'add.js']) {
  fs.copyFileSync(path.join(sourceDir, file), path.join(outputDir, file));
}
```

Приклад `tests/basic.test.js`:

```js
const { add } = require('../src/add');

test('BasicAddition', () => {
  expect(add(2, 3)).toBe(5);
});
```

У `ci.sh` встанови shebang `#!/usr/bin/env bash`, а після створення познач файл виконуваним:

```sh
git update-index --chmod=+x ci.sh
```

## Ідемпотентність і правила роботи з файлами

- Перед зміною `package.json` прочитай і збережи його наявні налаштування. Не додавай дублікати ключів чи scripts; онови відповідні поля на місці, зберігаючи не пов'язані з цим налаштування.
- Перевір цільові файли перед створенням. Не перезаписуй наявні файли без перевірки вмісту.
- Якщо файл уже існує й відрізняється від потрібного, не перезаписуй його; повідом шлях і різницю та зупинись, якщо продовження створить неузгоджений стан.
- Повторний запуск не має дублювати поля `package.json`, тести чи інший вміст.
- Після змін `package.json` виконай `npm install`, щоб оновити або створити відповідний `package-lock.json`.

## Перевірки

1. Переконайся, що Jest проходить тест `BasicAddition`.
2. Запусти `npm run build` і переконайся, що існує `dist/hello.js`.
3. Запусти `node dist/hello.js` і перевір, що вивід містить `Hello, World!`.
4. Перевір `ci.sh` і `ci.bat`: у кожному послідовно виконуються встановлення залежностей, тести та збірка; у `ci.bat` перед кожною npm-командою є `call`, а після неї перевіряється `%errorlevel%`.
5. Переконайся, що `ci.sh` має executable-біт у Git index.

## Типові помилки

- **Не знайдено `node` або `npm`:** зупинись, вкажи, яку саме команду не знайдено, і повідом, що потрібне встановлене середовище Node.js/npm. Не вважай перевірки успішними.
- **Відсутній `package-lock.json` для `npm ci`:** спочатку виконай `npm install`, щоб згенерувати lock-файл. У CI-скриптах використовуй `npm install` як fallback лише коли `package-lock.json` відсутній.
- **У `ci.bat` пропущено `call`:** додай `call` перед кожним викликом `npm`. Без нього batch-скрипт може завершитися після першої npm-команди, і тести чи збірка не виконаються.
- **npm-команда завершилася помилкою:** у `ci.bat` перевір `%errorlevel%` одразу після кожної npm-команди та завершуй роботу з ненульовим кодом; у `ci.sh` збережи `set -euo pipefail`, щоб помилка зупинила скрипт.

## Приклад входу та очікуваного результату

Вхід:

```text
src/hello.js існує
src/add.js існує
```

Очікуваний результат після перевірок:

```text
PASS tests/basic.test.js
  ✓ BasicAddition

dist/hello.js існує
$ node dist/hello.js
Hello, World!
3
```
