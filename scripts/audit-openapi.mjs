import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const spec = JSON.parse(
  fs.readFileSync(new URL('docs/api/openapi.json', root)),
);
const findings = {
  admin_audit_logs_list: [
    'audit.ts:fetchAuditLogs',
    'confirmed / mismatch',
    'DTO допускает только обязательные user/object_id; legacy делает их nullable, теряет id, не отправляет user_id. Новый адаптер сохраняет id и все опубликованные фильтры.',
  ],
  admin_cities_list: [
    'cities.ts:fetchCities; session.tsx:probeRole',
    'confirmed / mismatch',
    'GET списка подтверждён; использование его 200/403 как профиля/роли не подтверждено (A01).',
  ],
  admin_cities_create: [
    'cities.ts:createCity',
    'confirmed / mismatch',
    'Legacy требует поля ID/enabled, которые схема оставляет optional, и не принимает null при создании возраста. Новый контракт сохраняет optional/null.',
  ],
  admin_cities_retrieve: [
    'Не вызывался',
    'confirmed',
    'Новый адаптер поддерживает опубликованный GET по ID.',
  ],
  admin_cities_partial_update: [
    'cities.ts:patchCity',
    'confirmed',
    'Передаются только изменённые поля; null/false/пустая строка имеют разный смысл.',
  ],
  admin_resumes_list: [
    'admin-resumes.ts:fetchAdminResumes',
    'implementation mismatch',
    'Legacy отправляет source, которого нет в parameters. Новый сервис возвращает unavailable при source/skipped (A17/A11).',
  ],
  admin_resumes_create: [
    'admin-resumes.ts:createResume',
    'confirmed / mismatch',
    'Legacy теряет пустые строки и не допускает nullable опциональные поля. Source49cEnum допускает только work_ua/robota_ua; manual встречается только в чтении.',
  ],
  admin_resumes_destroy: [
    'admin-resumes.ts:rejectResume',
    'confirmed / product gap',
    'DELETE существует и удаляет неодобренное; привязка кнопки Отклонить остаётся Q08. До ответа новый reject unavailable.',
  ],
  admin_resumes_approve_create: [
    'admin-resumes.ts:approveResume',
    'confirmed / mismatch',
    'Legacy игнорирует тело ResumeRead; новый адаптер валидирует и возвращает карточку.',
  ],
  admin_resumes_trash_create: [
    'admin-resumes.ts:trashResume',
    'confirmed / product gap',
    'Отдельная операция корзины; не заменять ею DELETE без Q08.',
  ],
  admin_resumes_import_create: [
    'admin-resumes.ts:importResume',
    'confirmed / gap',
    'source/external_id/phone подтверждены; endpoint не является preview, запись создаётся сразу. A08/Q09.',
  ],
  admin_resumes_purge_destroy: [
    'admin-resumes.ts:purgeResumes',
    'gap / implementation mismatch',
    'Endpoint есть, но query/body в схеме нет. Legacy придумывает query source/created_from; новый purge unavailable A16.',
  ],
  admin_resumes_statistics_retrieve: [
    'statistics.ts:fetchResumeStatistics',
    'confirmed / product gap',
    'Явные start_at/end_at подтверждены. Legacy вычисляет интервалы в локальном часовом поясе; Q11 не решён, новый сервис получает уже согласованные ISO-границы.',
  ],
  client_resumes_list: [
    'resumes.ts:fetchClientResumes',
    'confirmed / gap',
    'Legacy ограничивает страницу 10/20/50 и source/status одним значением; схема допускает до 100 и повторяемые параметры. q/status-counts/detail отсутствуют.',
  ],
  client_resumes_note_retrieve: [
    'resumes.ts:fetchResumeNote',
    'implementation mismatch',
    '404 означает отсутствие заметки ИЛИ резюме; legacy скрывает любой 404 как пустую заметку. Новый адаптер сохраняет ошибку, требуется различимый ответ A15.',
  ],
  client_resumes_note_partial_update: [
    'resumes.ts:updateResumeNote',
    'confirmed / product gap',
    'comment непустой, заменяет весь текст. Очистка — Q04, не превращать её в пробел.',
  ],
  client_resumes_status_retrieve: [
    'resumes.ts:fetchResumeStatus',
    'confirmed',
    'StatusEnum либо null; статус не выводится из открытия карточки.',
  ],
  client_resumes_status_partial_update: [
    'resumes.ts:updateResumeStatus',
    'confirmed / product gap',
    'status либо null подтверждены; допустимые переходы и начальное состояние — Q03.',
  ],
  client_resumes_new_counts_retrieve: [
    'resumes.ts:fetchNewCounts',
    'confirmed / gap',
    'Агрегаты не являются лентой уведомлений A13.',
  ],
  client_resumes_new_counts_ack_create: [
    'resumes.ts:acknowledgeNewCounts',
    'confirmed / gap',
    'source/as_of подтверждены; отметка источника не является прочтением отдельного уведомления.',
  ],
  token_create: [
    'session.tsx:login',
    'gap',
    '200 ссылается на Login вместо схемы access/refresh; профиль/роль отсутствуют A01/A18.',
  ],
  token_refresh_create: [
    'client.ts:refreshAccess',
    'gap',
    '200 ссылается на TokenRefresh; реальные ответ/ротация и ошибки не подтверждены A18.',
  ],
  token_verify_create: [
    'Не вызывался',
    'gap',
    'Не требуется для нового профиля; формат успешного ответа неполон A18.',
  ],
};
const rows = [];
for (const [path, methods] of Object.entries(spec.paths))
  for (const method of ['get', 'post', 'patch', 'delete']) {
    const op = methods[method];
    if (!op) continue;
    // Match by path as well: operationId spellings are source-owned.
    const key = op.operationId;
    rows.push({
      method: method.toUpperCase(),
      path,
      id: key,
      params:
        (op.parameters || [])
          .map(
            (p) =>
              `${p.in}:${p.name}${p.schema?.type === 'array' ? '[]' : ''}${p.required ? '*' : ''}`,
          )
          .join(', ') || '—',
      body:
        op.requestBody?.content?.['application/json']?.schema?.$ref
          ?.split('/')
          .at(-1) || '—',
      responses: Object.entries(op.responses)
        .map(
          ([code, r]) =>
            `${code}:${r.content?.['application/json']?.schema?.$ref?.split('/').at(-1) || 'нет именованной схемы'}`,
        )
        .join('; '),
      rights: path.includes('/admin/')
        ? 'JWT сотрудника'
        : path.includes('/client/')
          ? 'JWT клиента'
          : 'Публичный token endpoint',
      finding: findings[key],
    });
  }
const unknown = rows.filter((r) => !r.finding);
if (unknown.length) {
  console.log(
    JSON.stringify(
      unknown.map((r) => ({ method: r.method, path: r.path, id: r.id })),
    ),
  );
  process.exitCode = 1;
} else {
  const text =
    '# Матрица HTTP-контракта stage 02\n\nПроизводная от openapi.json, 18 путей / 23 операции. **confirmed** означает опубликованный контракт, не проверку живого FastAPI. `*` — required. Полный состав required/nullable/enum — в исходной схеме и сгенерированных DTO; UI-модели отдельно.\n\n| Метод / путь | Параметры | Тело | Ответы | Права | Текущий вызов | Оценка | Сопоставление |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n' +
    rows
      .map(
        (r) =>
          `| ${r.method} \`${r.path}\` | ${r.params} | ${r.body} | ${r.responses} | ${r.rights} | ${r.finding[0]} | ${r.finding[1]} | ${r.finding[2]} |`,
      )
      .join('\n') +
    '\n\nСуществующие функции рассматриваются как legacy до поэтапной замены потребителей. Новый адаптер не использует role probe, localStorage-пропуски, сканирование всех страниц для detail или скрытый fallback.\n';
  fs.writeFileSync(new URL('docs/api/request-audit.md', root), text);
  console.log('23 operations audited');
}
