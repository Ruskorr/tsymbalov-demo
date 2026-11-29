# Передача текущей версии Mini App

Зафиксированный дизайн: Porsche с подъездом и остановкой, интерактивные дверь, фары и колёса с дымом; стеклянные карточки двигателя, колёс и салона; светлая и тёмная темы.

## Запуск

Нужен Node.js 22+. npm-пакеты не требуются.

```sh
node scripts/build.mjs
node scripts/server.mjs
```

Открыть http://localhost:4173/app/?theme=dark#catalog . Светлая тема переключается значком в шапке.
Для просмотра на телефоне использовать адрес компьютера в той же сети с портом 4173.

## Проверка

```sh
node scripts/check.mjs
node scripts/check-feature-transitions.mjs
```

Основной интерактивный блок: `src/catalog-feature.js`. Стили: `src/style.css`, `src/glass-system.css`, `src/catalog-themes.css`. Видео и кадры двери: `assets/video`. Схемы карточек: `assets/brand/specs/*-line-v2.png`.

`dist` создаётся сборкой и не хранится в Git. Локальные исследования и промежуточные резервные копии не входят в эту передачу. Публикация репозитория не разворачивает сайт и не подключает Telegram-бота.
