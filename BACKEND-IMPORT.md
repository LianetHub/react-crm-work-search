# Бэкенд — пробелы для фронта

## Импорт резюме

1. Нужен `POST /api/v1/admin/resumes/import/preview/` — предпросмотр по ссылке без записи в БД.  
   Тело: `{ "url": "https://www.work.ua/resumes/10261882/" }`  
   (альтернатива: `{ "source": "work_ua", "external_id": "10261882" }`)  
   Ответ: данные резюме + `preview_token` (или признак дубликата).
2. `POST /api/v1/admin/resumes/import/` падает с **502** (`Не удалось получить резюме из источника`) на реальных ссылках Work.ua и Robota.ua.  
   После preview добавление — тем же endpoint с `{ "preview_token": "...", "phone": "+380..." }`.

## Автовыгрузка (города)

3. Нет `DELETE /api/v1/admin/cities/{id}/` — удаление города из ТЗ невозможно; фронт показывает unavailable.
4. `POST /api/v1/admin/cities/` — полный `CityWrite` (name, `*_id`, ages, enabled). Фронт шлёт все поля из модалки добавления.
5. В схеме `age_from` 14–65, `age_to` 29–65; продукт/UI раньше допускал 0–100 — фронт выровнен под схему.

## Прочее (контракта нет)

6. Accounts CRUD, settings/Telegram HTTP, GET resume by id, лента уведомлений, skip/purge body, клиентский справочник городов — в OpenAPI отсутствуют; фронт не имитирует успех.
