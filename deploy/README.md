# Публикация CRM на https://onyxhire-crm.com/

[Frontend](../.github/workflows/frontend.yml) запускает проверки для pull request в `master`, push в `master` и ручного запуска. В CI входят установка по lock-файлу, проверка контрактов и кода, тесты, сборка, проверка маршрутов Nginx и браузерные сценарии парсеров с тестовыми ответами. Для CI доступ к продакшену не требуется.

По умолчанию публикация запускается вручную через **Actions → Frontend → Run workflow → master**. После успешной первой выкладки можно включить деплой при каждом push в `master` переменной **репозитория** `PRODUCTION_AUTO_DEPLOY=true`. Если удалить переменную или поставить `false`, останется ручной режим. Запуски из pull request не публикуют сборки.

## Однократная подготовка

Понадобятся права настройки репозитория и административный доступ на сервер. Команды для Ubuntu выполняются при подготовке первой выкладки. Скопируйте на сервер из проверенного коммита только `publish.py`, `onyxhire-frontend.conf` и публичный ключ CI. Приватный ключ хранится отдельно от репозитория.

1. На доверенном компьютере создайте отдельную пару Ed25519 для CI. Укажите новый путь вне проекта и оставьте парольную фразу пустой для запуска без оператора.

```sh
ssh-keygen -t ed25519 -f ~/.ssh/onyxhire-frontend-ci -C onyxhire-frontend-ci
```

2. На сервере из каталога с тремя файлами создайте пользователя и установите обработчик. Для повторного обновления скрипта достаточно команды `install` для `publish.py`. Нужны Python 3, curl и доступ к локальному HTTPS на порту 443.

```sh
sudo useradd --create-home --user-group --shell /bin/sh onyx-deploy
sudo install -d -o onyx-deploy -g onyx-deploy -m 0755 /var/www/onyxhire-frontend
sudo install -o root -g root -m 0755 publish.py /usr/local/bin/onyxhire-publish
sudo install -d -o onyx-deploy -g onyx-deploy -m 0700 /home/onyx-deploy/.ssh
printf 'restrict,command="/usr/local/bin/onyxhire-publish" %s\n' "$(cat onyxhire-frontend-ci.pub)" |
    sudo install -o onyx-deploy -g onyx-deploy -m 0600 /dev/stdin /home/onyx-deploy/.ssh/authorized_keys
```

Ключ разрешает только `publish <SHA коммита>` с архивом через stdin. Пользователю не нужны sudo, доступ к исходникам Django или пароль администратора. Закрытый ключ CI позволяет менять код сайта, поэтому ограничьте доступ к окружению публикации.

3. В GitHub откройте **Settings → Environments → production**. Разрешите публикацию только из ветки `master`, исключите теги. Добавьте три секрета окружения и при необходимости обязательное подтверждение релиза.

| Секрет              | Значение                                                                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PROD_SSH_HOST`     | DNS-имя или IP сервера SSH без схемы и порта. Используется порт 22.                                                                                         |
| `PROD_SSH_HOST_KEY` | Публичный ключ сервера, два поля `ssh-ed25519 AAAA…`. Получите его через доверенную консоль командой `cut -d ' ' -f 1,2 /etc/ssh/ssh_host_ed25519_key.pub`. |
| `PROD_DEPLOY_KEY`   | Содержимое приватного ключа `onyxhire-frontend-ci` со строками начала и конца.                                                                              |

4. Подключите правила фронтенда в действующем HTTPS-блоке Nginx для `onyxhire-crm.com`. Сохраните имеющиеся TLS, `location /` с проксированием на Django, `/static/` и `/media/`. HTTP-блок с перенаправлением на HTTPS остаётся без изменений.

```sh
sudo install -o root -g root -m 0644 onyxhire-frontend.conf /etc/nginx/snippets/onyxhire-frontend.conf
sudo cp -a /etc/nginx/sites-available/resumeservice "/etc/nginx/sites-available/resumeservice.bak-$(date +%Y%m%d-%H%M%S)"
sudoedit /etc/nginx/sites-available/resumeservice
```

Внутри HTTPS-блока `server` добавьте одну строку перед `location /`.

```nginx
include /etc/nginx/snippets/onyxhire-frontend.conf;
```

Выполните `sudo nginx -t && sudo systemctl reload nginx` и запустите первую публикацию. До появления первой сборки страницы CRM ответят HTTP 503. В случае ошибки первой установки удалите строку подключения и повторите проверку и reload. При смене маршрутов синхронизируйте [правила](onyxhire-frontend.conf) с [картой SPA](../src/app/route-map.ts) и обновите серверный файл отдельно.

## Проверка и откат

Nginx отдаёт CRM на `/`, `/login`, `/app/…` и адресах CRM в `/admin`. У Django остаются `/api/v1/`, `/admin/`, `/admin/login/` и `/admin/resumes/` с завершающим слешем. Очередь CRM открывается на `/admin/resumes` без завершающего слеша.

На сервер передаётся только архив сборки. Обработчик распаковывает его в отдельный каталог, переключает ссылку `current` и сверяет через HTTPS страницы CRM и содержимое JS и CSS с файлами релиза. Дополнительно проверяются форма входа Django и ответ 401 от `/api/v1/users/me/` без токена. При ошибке проверки восстанавливается предыдущая ссылка. Nginx продолжает отдавать файлы предыдущей сборки по их хешированным именам.

После успешной публикации проверьте вход и загрузку данных под своей учётной записью. Если проблема обнаружена позже, при наличии предыдущей версии на сервере выполните следующую команду.

```sh
sudo -u onyx-deploy /usr/local/bin/onyxhire-publish rollback
```

Откат также выполняет проверку. Для возврата к более раннему состоянию подготовьте исправление в `master` и запустите новый релиз.
