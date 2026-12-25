# Portal 4u PWA

Live app: https://portal-4u.smothhg.workers.dev

The board includes a delayed-only filter. Settings let you disable interface animations and glass highlights. Preferences are saved on the device.

Мобильная веб-версия табло, карты и планировщика на базе Transitous и MapLibre.

## Запуск

Из этой папки выполните `python -m http.server 8080` и откройте http://localhost:8080.
Для установки на iPhone разместите содержимое папки на HTTPS-хостинге, например Cloudflare Pages.
В Safari выберите «Поделиться» → «На экран Домой».

Сервисный работник сохраняет оболочку приложения и последнее табло для офлайн-доступа.
Карта, поиск и планировщик требуют сети. Позиции и скорость поездов рассчитываются по расписанию.

MapLibre GL JS распространяется по лицензии BSD-3-Clause. Лицензия находится в `vendor/LICENSE.txt`.
