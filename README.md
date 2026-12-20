# RustFOV

Интерфейс на React и TypeScript. Для локального запуска используйте [Compose из backend](https://github.com/dmitriyBreyfogel/rustfov). Каталоги frontend и backend должны находиться рядом. Секреты Steam нужны только backend.

Для разработки без контейнера фронтенда нужны Node.js 22.14 или новее в ветке 22 и два локальных Java-сервиса на портах 8081 и 8082. Освободите порт 5173 перед запуском Vite.

```shell
npm ci
npm run dev
npm run build
npm test
```

Playwright использует установленный Edge и тестовые ответы API. Для Chrome задайте BROWSER_CHANNEL=chrome. Тесты не входят в Steam. Вручную проверьте вход на [localhost:5173](http://localhost:5173) и переход к своему профилю.

Профиль и игровая информация должны быть открыты. Статус Rust в Steam не подтверждает подключение к игровому серверу. Поиск по произвольному нику ограничен ранее просмотренными профилями.
