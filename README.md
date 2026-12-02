# csad2026KI401MendelRomanVasylovych15

**ПІП:** [Мендель Роман Васильович]  
**Група:** [КІ401]  
**Варіант:** 3 (JavaScript, npm scripts, Jest)

## Опис проєкту

Проєкт містить AI-агента для VS Code Copilot, який створює кросплатформний JavaScript Hello World проєкт. Агент налаштовує npm scripts, збірку та Jest-тести, а також GitHub Actions для перевірок на Windows, Linux і macOS.

## Запуск агента

1. Відкрийте папку репозиторію у VS Code.
2. Відкрийте Copilot Chat.
3. Виберіть агента `build-engineer`.
4. Виконайте команду `/init`.

## Commands

- `/git-init` — перевірити Git-репозиторій і налаштувати `.gitignore`.
- `/create-project` — створити базову структуру JavaScript-проєкту.
- `/create-build` — налаштувати npm scripts, збірку, Jest і CI-скрипти.
- `/create-actions` — створити GitHub Actions workflow для Windows, Linux і macOS.
- `/check` — перевірити проєкт, збірку, тести та CI без виправлення файлів.
- `/init` — послідовно виконати налаштування проєкту й фінальні перевірки.