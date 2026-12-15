# Контракт ResumeService, 15 декабря 2026

[Полная схема](https://denisbackend.com/resume-service/api/v1/schema/?format=json) сохранена в [openapi.json](./openapi.json) 15.12.2026. Содержит 28 путей, 39 операций и 77 компонентных схем.

[Покрытие всех операций](./coverage.md) и [вопросы к бэкенду по переписке 14–15 декабря](./feedback-15-12.md).

## Изменения 15 декабря

- `GET admin/cities/` принимает повторяемый `source`, `page_size`, `work_ua_page`, `robota_ua_page`. Для каждого источника возвращает собственные страницы с настройками, `enabled` и `pending_resumes_count`. При генерации учтены и массив из схемы, и одиночный объект из ответа сервера. Для создания, редактирования и чтения по ID остаётся плоский `CityRead`.
- `GET client/calls/` возвращает `PaginatedScheduledCallList` за текущие сутки. Для вкладки «Все предстоящие» фронтенд читает поле `note.call_at` по всем страницам `GET client/resumes/`. Изменение и отмена по-прежнему используют `PUT client/resumes/{id}/call/`.
- Клиентские резюме содержат личную запись `note`, статус по умолчанию `new`. В ответах восемь статусов. Очистка через `PATCH` со значением `null` возвращает `new`.
- В DTO аккаунтов необязательная строка `telegram` до 255 символов заменила `email`. Поле `active_subscriptions` содержит только действующие подписки.
- Очередь использует `GET admin/resumes/?city_id=…&accepted=false`. У `filled` и `is_trash` серверные значения по умолчанию. Поле `photo_url` используется для показа изображения, файл передаётся в `photo`.

## Устройство интеграции

- `src/shared/api/generated/dto.ts`: исходные имена полей, отдельные типы запросов/ответов и `Operations` для query/path/body и каждого HTTP-кода. Обязательность и nullable сохраняются; readOnly исключается из запросов, writeOnly — из ответов.
- `generated/schemas.ts`: проверка типов, enum, pattern, длины, числовых границ, oneOf и форматов на границе HTTP. Неизвестные поля ответа сохраняются, неизвестные поля запроса отклоняются.
- `wire.ts`: выбор метода, URL и схем по operationId. Сохраняет null/false/0/пустую строку, удаляет только undefined. Повторяемые query-параметры сериализуются отдельно. Ответ 204 не читается как JSON; ошибки сохраняют HTTP-код, X-Request-ID, поля и исходный JSON.
- `adapters/`: авторизация, аккаунты, резюме, звонки, уведомления, города, импорт и отчёты. Только здесь wire DTO преобразуются в модели интерфейса. Пагинация и личные данные ClientResumeRead.note сохранены.
- `client.ts`: bearer token, общий refresh для конкурентных 401, один повтор и защита от ответов прежней сессии. Logout локальный, отдельного серверного метода нет.

Ошибки без опубликованной схемы имеют тип unknown. Формат ошибки не придумывается. DELETE purge передаёт JSON с обязательным массивом source и необязательной датой created_from. Для изменения и одобрения с файлом используется multipart/form-data, для очистки загруженного фото — JSON с photo: null. Отдельный token/verify не требуется текущему JWT/refresh-сценарию; его контракт доступен.

## Обновление и проверка

Генерация локальная и не требует сети, секретов или каталога docs:

```sh
npm run contracts:generate
npm run contracts:check
npm run check
npm run build
```

При обновлении заменить полный openapi.json, проверить overrides.mjs, перегенерировать и изучить diff. Generated-файлы вручную не менять. В ключах paths удалён префикс `/resume-service`, который уже включён в `VITE_API_BASE_URL`. Адаптация при генерации — эквивалент Python Unicode-паттерна username для JavaScript; поля, ограничения и схемы авторизации не подменяются. TokenPairResponse/TokenRefreshResponse теперь опубликованы сервером.

openapi-parity.test.ts сверяет все 39 операций и 77 схем в обоих направлениях. wire-contract.test.ts проверяет опубликованные примеры. api-10-12.test.ts, api-13-12.test.ts и браузерные сценарии проверяют новые адаптеры и пользовательские действия на контролируемых HTTP-ответах. Эти проверки не подтверждают работу всех методов на живом сервере.

Ручное добавление использует POST admin/resumes/: обязательны source, full_name, job_title, phone, search_city_id. Дополнительные age/residence_city/work_locations/work_experience/education сохраняются, успех требует 201 ResumeRead. Импорт по ссылке использует POST admin/resumes/import/ с source, external_id, phone, search_city_id. Справочник активных городов возвращает GET cities/.

[Аудит 09.12](./AUDIT-2026-12-09.md) — исторический отчёт предыдущей версии, не актуальный список ограничений.
