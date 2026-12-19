#!/bin/bash
set -euo pipefail
[[ -f /.dockerenv && -f /deploy/onyxhire-frontend.conf && -f /dist/index.html ]]
[[ ! -e /var/www/onyxhire-frontend ]]
mkdir -p /var/www/onyxhire-frontend/previous/assets
ln -s /dist /var/www/onyxhire-frontend/current
echo 'old asset' > /var/www/onyxhire-frontend/previous/assets/prev.js
cat > /tmp/frontend-test.conf <<'EOF'
events {}
http {
include /etc/nginx/mime.types;
server {
    listen 8080;
    access_log off;
    server_name localhost;
    location /static/ { return 418; }
    location /media/ { return 418; }
    location / { return 418; }
    include /deploy/onyxhire-frontend.conf;
}
}
EOF
nginx -t -c /tmp/frontend-test.conf
nginx -c /tmp/frontend-test.conf
for route in / /index.html /login /app/candidates /admin /admin/statistics /admin/resumes /admin/resumes/import /admin/resumes/123 /admin/accounts/8 /admin/regions /admin/activity '/app/candidates/55?source=work'; do
    curl -fsS "http://127.0.0.1:8080$route" -o /tmp/result -D /tmp/headers
    cmp /tmp/result /dist/index.html
    grep -qi 'Content-Type: text/html' /tmp/headers
    grep -qi 'Cache-Control: no-store' /tmp/headers
done
for route in /admin/ /admin/login/ /admin/resumes/ /admin/resumes/resume/ /api/v1/schema/ /api/v1/admin/parsers/instances/ /static/foo /media/foo; do
    test "$(curl -sS -o /dev/null -w '%{http_code}' "http://127.0.0.1:8080$route")" = 418
done
for file in /dist/assets/* /dist/fonts/*.woff2 /dist/favicon.svg /dist/design/candidates/*.svg /dist/icons/*.svg; do
    curl -fsS "http://127.0.0.1:8080${file#/dist}" -o /tmp/result
    cmp /tmp/result "$file"
done
test "$(curl -sS http://127.0.0.1:8080/assets/prev.js)" = 'old asset'
test "$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/assets/404.js)" = 404
echo 'SPA, Django, API, files, cache and previous build passed'
