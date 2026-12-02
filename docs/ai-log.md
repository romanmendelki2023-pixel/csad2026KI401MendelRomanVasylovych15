1. Я роблю лабораторну роботу: AI-агент для VS Code Copilot, який у репозиторії
   генерує кросплатформний JavaScript проєкт Hello World (npm scripts + Jest) і CI
   на GitHub Actions (Windows, Linux, macOS).
   Зараз я в гілці develop і створюю ТІЛЬКИ інструкції агента (manifest, skills,
   prompts-команди, документацію). Не створюй src/, tests/, scripts/, package.json, ci.yml, ci.sh, ci.bat:
   їх згенерує агент пізніше в гілці feature.
   Файли створюй по одному, коли я попрошу. Мова інструкцій: українська,
   імена файлів і команд: англійською.
2. Створи файл .github/agents/build-engineer.agent.md з YAML frontmatter
   (description, tools) і розділами:
   1. Роль: build engineer для JavaScript/npm проєктів.
   2. Область відповідальності: scaffold, збірка, юніт-тести, CI.
   3. Доступні skills: project-scaffold, build-and-test, github-actions (з шляхами).
   4. Доступні commands: git-init, create-project, create-build, create-actions,
      check, init (з коротким описом).
   5. Правила роботи з файлами: ніколи не перезаписувати наявні файли без
      перевірки; ідемпотентність (повторний запуск не дублює вміст); показувати
      diff/список змін перед завершенням.
   6. Заборонені дії: видалення файлів, git push --force, переписування історії,
      зміна захисту гілок, робота з секретами/токенами, публікація даних.
   7. Порядок роботи.
   8. Критерії успішного завершення: існує dist/hello.js і node dist/hello.js друкує Hello, World!; тест BasicAddition (Jest) проходить; ci.yml містить ubuntu/windows/macos і лише викликає ci.sh/ci.bat; node_modules/ і dist/ не під Git; check завершується без помилок.
   9. Поведінка при помилці: зупинитись, показати причину, не вважати роботу успішною.
3. Створи .github/skills/project-scaffold/SKILL.md.
   Frontmatter: name: project-scaffold, description (коли застосовувати).
   Вхід: language=JavaScript, project_name=hello.
   Вихід: src/hello.js (друкує "Hello, World!" і використовує add), src/add.js
   (function add(a, b), module.exports = { add }, CommonJS), порожні каталоги tests/
   та docs/, README (якщо немає).
   Правила: не перезаписувати наявні файли; якщо файл існує і відрізняється, повідомити.
   Перевірки: src/hello.js існує; вказана команда запуску (node src/hello.js).
   Типова помилка: файл вже існує з іншим вмістом.
   Додай приклад входу та очікуваного результату.
4. Створи .github/skills/build-and-test/SKILL.md.
   Frontmatter: name: build-and-test, description (коли застосовувати).
   Вхід: наявні src/hello.js, src/add.js.
   Вихід: package.json (name hello, version 1.0.0, private true, scripts: start = node src/hello.js,
   build = node scripts/build.js, test = jest; devDependencies: jest), scripts/build.js
   (кросплатформно через fs створює dist/ і копіює туди src/hello.js та src/add.js),
   tests/basic.test.js з тестом BasicAddition (expect(add(2, 3)).toBe(5)),
   package-lock.json (згенерувати командою npm install), скрипти ci.sh (bash, set -euo pipefail)
   і ci.bat: npm ci (або npm install, якщо package-lock.json відсутній), npm test,
   npm run build. ci.sh має бути виконуваним (git update-index --chmod=+x).
   У ci.bat кожну команду npm викликати через call і після кожної перевіряти
   %errorlevel%, завершуючись з ненульовим кодом при помилці.
   Перевірки: Jest показує BasicAddition passed; існує dist/hello.js і
   node dist/hello.js друкує Hello, World!. Типові помилки: node/npm не знайдено;
   відсутній package-lock.json для npm ci; у ci.bat забули call перед npm
   (скрипт обривається після першої команди). Ідемпотентність: не дублювати
   поля в package.json.
   Додай приклад входу та очікуваного результату.
5. Створи .github/skills/github-actions/SKILL.md.
   Frontmatter: name: github-actions, description (коли застосовувати).
   Вихід: .github/workflows/ci.yml: тригери push і pull_request на develop та master;
   одна job з matrix os: [ubuntu-latest, windows-latest, macos-latest], fail-fast: false;
   кроки: checkout, actions/setup-node@v4 з node-version: "20", запуск ./ci.sh (не Windows, shell: bash) або ci.bat (Windows, shell: cmd),
   upload-artifact з dist/ (actions/upload-artifact@v4, унікальне ім'я hello-${{ matrix.os }},
   if-no-files-found: error). ВАЖЛИВО: у кроках run файлу ci.yml НЕ має бути команд npm/node/jest напряму,
   лише запуск ci.sh/ci.bat. Без секретів.
   Перевірки: YAML валідний (python -c "import yaml..." або actionlint, якщо є);
   у файлі є три ОС; немає слів token/password/secret.
   Типова помилка: ci.sh без прав на виконання.
   Додай приклад входу та очікуваного результату.
6. Створи .github/prompts/git-init.prompt.md.
   Frontmatter: description, agent: build-engineer.
   Розділи: Передумови, Дії, Очікувані файли, Команди перевірки,
   Повідомлення про помилку, Ідемпотентність.
   Дії: перевірити, що поточний каталог є git-репозиторієм (git rev-parse); створити .gitignore або ДОПОВНИТИ його без дублів рядками build/, dist/, out/, .vs/, node_modules/, coverage/, npm-debug.log*, .env, *.pem, *.key; показати git status.
   Нічого не видаляти.
7. Створи .github/prompts/create-project.prompt.md.
   Frontmatter: description, agent: build-engineer.
   Розділи: Передумови (git-репозиторій), Дії (виконати інструкції зі skill .github/skills/project-scaffold/SKILL.md з language=JavaScript, project_name=hello), Очікувані файли (src/hello.js, src/add.js), Команди перевірки (src/hello.js існує), Повідомлення про помилку, Ідемпотентність.
8. Створи .github/prompts/create-build.prompt.md.
   Frontmatter: description, agent: build-engineer.
   Розділи: Передумови (є src/hello.js, src/add.js), Дії (виконати skill .github/skills/build-and-test/SKILL.md), Очікувані файли (package.json, package-lock.json, scripts/build.js, tests/basic.test.js, ci.sh, ci.bat), Команди перевірки, Повідомлення про помилку, Ідемпотентність.
9. Створи .github/prompts/create-actions.prompt.md.
   Frontmatter: description, agent: build-engineer.
   Розділи: Передумови (є ci.sh і ci.bat), Дії (виконати skill .github/skills/github-actions/SKILL.md), Очікувані файли (.github/workflows/ci.yml), Команди перевірки (валідність YAML, три ОС, виклик лише ci.sh/ci.bat), Повідомлення про помилку, Ідемпотентність.
10. Створи .github/prompts/check.prompt.md.
    Frontmatter: description, agent: build-engineer.
    Режим: ТІЛЬКИ ЧИТАННЯ. Не створювати і не змінювати файли проєкту (тимчасові каталоги node_modules/, dist/ дозволені, вони в .gitignore).
    Виконати перевірки і вивести таблицю PASS/FAIL:
    1. Існують .github/agents/build-engineer.agent.md і три SKILL.md.
    2. Кожен skill має розділи Вхід, Вихід, Перевірки.
    3. Існують src/hello.js, src/add.js, tests/basic.test.js, package.json, package-lock.json, scripts/build.js, ci.sh, ci.bat.
    4. npm ci (або npm install, якщо немає package-lock.json) і npm run build проходять.
    5. npm test: BasicAddition passed.
    6. Існує dist/hello.js і node dist/hello.js друкує Hello, World!.
    7. ci.yml: валідний YAML, містить ubuntu-latest, windows-latest, macos-latest, у кроках run викликає лише ci.sh/ci.bat (без прямих команд npm/node/jest).
    8. git ls-files не містить build/, dist/, node_modules/, .env, *.key, *.pem.
    9. .gitignore містить build/, dist/ і node_modules/.
    Якщо є хоча б один FAIL: вказати який саме і завершити зі статусом FAILED. Якщо все PASS: статус PASSED.
    Додай розділи: Передумови, Повідомлення про помилку.
11. Створи .github/prompts/init.prompt.md.
    Frontmatter: description, agent: build-engineer.
    Ти оркестратор. Виконуй кроки СТРОГО по порядку, читаючи і виконуючи інструкції з файлів:
    1. .github/prompts/git-init.prompt.md
    2. .github/prompts/create-project.prompt.md
    3. .github/prompts/create-build.prompt.md
    4. .github/prompts/create-actions.prompt.md
    5. .github/prompts/check.prompt.md
    Після кожного кроку перевіряй результат. Якщо крок завершився помилкою: ЗУПИНИСЬ, не виконуй наступні, виведи звіт (який крок, причина, що виправити). Не оголошуй успіх без PASSED від check.
    Повторний запуск не повинен руйнувати чи дублювати наявні файли.
    У кінці виведи таблицю: крок, статус, створені/змінені файли.
    Додай розділи: Передумови, Очікувані файли, Повідомлення про помилку.
12. Онови README.md (зараз там лише назва репозиторія, збережи її): ПІП [Мендель Роман Васильович], група [КІ401], варіант 3 (JavaScript, npm scripts, Jest), короткий опис проєкту, розділ "Запуск агента": відкрити папку у VS Code, відкрити Copilot Chat, вибрати агента build-engineer, виконати /init. Додай список commands. Залиш плейсхолдери для ПІП і групи.
13. Створи docs/architecture.md з розділами:
    1. Які проблеми вирішує агент.
    2. Які skills використовує і за що вони відповідають.
    3. Які commands доступні користувачу.
    4. Які дані передаються між етапами (project_name -> src/ -> package.json/scripts/build.js -> ci.sh/ci.bat -> ci.yml).
    5. Як оркестратор init обробляє помилки.
    6. Таблиця відповідності файлів ролям: agent -> .github/agents/, skills -> .github/skills/, commands -> .GitHub/prompts/.
    7. Примітка, що використано формат VS Code Copilot (custom agents, prompt files, agent skills).
14. Створи (або, якщо файл уже є, повністю перегенеруй) docs/ai-log.md: нумерований список усіх запитів, які я надсилав тобі в цьому чаті, від першого повідомлення до останнього, по порядку.
    Кожен запит перепиши дослівно, як я його надсилав, нічого не скорочуй і не виправляй. Відповіді в файл не записуй. Без заголовків, вступу, висновку і пояснень, тільки список: 1., 2., 3. і так далі.
    Включи всі мої повідомлення, зокрема повторні запити та запити на виправлення помилок. Поточний запит (про створення цього журналу) не включай. Якщо в якомусь запиті є паролі, токени чи ключі, заміни їх на [приховано] і скажи мені про це.
15. Виконай інструкції з файлу .github/prompts/init.prompt.md. Усі файли проєкту вже існують, тому нічого не перезаписуй і не дублюй (ідемпотентність). Не створюй і не змінюй .github/copilot-instructions.md.
16. /check
17. Важливо: у файлі docs/ai-log.md уже є 13 запитів із попереднього чату. Збережи їх без змін на початку списку, а далі додай усі запити з цього чату, продовживши нумерацію.
18. Створи docs/usage.md: точні команди запуску агента (VS Code, Copilot Chat, агент build-engineer, /init, /check), локальної збірки і перевірки (./ci.sh на Linux/macOS, ci.bat на Windows), запуску hello (node dist/hello.js), запуску тестів (npm test).
19. # Виконуйте по черзі в корені репозиторію. Якщо git status показує інші файли проєкту, створені Copilot, додайте і їх.
    # Тимчасові каталоги збірки (див. .gitignore) не додавайте.
    git add src tests scripts package.json package-lock.json
    git commit -m "feat: hello world with Jest"
