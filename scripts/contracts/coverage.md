# Покрытие API 15.12

39 операций. Все присутствуют в generated/dto.ts и generated/schemas.ts; параметры и все ответы проверяет openapi-parity.test.ts. Примеры из документации проверяет wire-contract.test.ts.

| Метод  | URL                                             | Тело запроса           | Успешный ответ                    | Использование                                                         |
| ------ | ----------------------------------------------- | ---------------------- | --------------------------------- | --------------------------------------------------------------------- |
| GET    | /api/v1/admin/audit-logs/                       | —                      | 200 PaginatedAdminAuditLogList    | Подключено                                                            |
| GET    | /api/v1/admin/cities/                           | —                      | 200 AdminCityGroups или массив    | Подключено                                                            |
| POST   | /api/v1/admin/cities/                           | CityWrite              | 201 CityRead                      | Подключено                                                            |
| GET    | /api/v1/admin/cities/{id}/                      | —                      | 200 CityRead                      | Подключено                                                            |
| PATCH  | /api/v1/admin/cities/{id}/                      | PatchedCityWrite       | 200 CityRead                      | Подключено                                                            |
| GET    | /api/v1/admin/resumes/                          | —                      | 200 PaginatedResumeReadList       | Подключено                                                            |
| POST   | /api/v1/admin/resumes/                          | ResumeCreate           | 201 ResumeRead                    | Подключено                                                            |
| GET    | /api/v1/admin/resumes/{id}/                     | —                      | 200 ResumeRead                    | Подключено                                                            |
| PATCH  | /api/v1/admin/resumes/{id}/                     | PatchedResumeUpdate    | 200 ResumeRead                    | JSON или multipart с фото                                             |
| DELETE | /api/v1/admin/resumes/{id}/                     | —                      | 204 без тела                      | Подключено                                                            |
| POST   | /api/v1/admin/resumes/{id}/approve/             | ResumeApprove          | 200 ResumeRead                    | Подключено                                                            |
| POST   | /api/v1/admin/resumes/{id}/trash/               | —                      | 200 ResumeRead                    | Подключено                                                            |
| POST   | /api/v1/admin/resumes/import/                   | ResumeImport           | 201 ResumeRead                    | Подключено                                                            |
| DELETE | /api/v1/admin/resumes/purge/                    | ResumePurge            | 200 ResumePurgeResult             | Явное подтверждение периода и источников                              |
| GET    | /api/v1/admin/resumes/statistics/               | —                      | 200 ResumeStatistics              | Подключено                                                            |
| GET    | /api/v1/admin/users/                            | —                      | 200 AdminUserGroups               | Подключено                                                            |
| POST   | /api/v1/admin/users/                            | AdminUserCreate        | 201 AdminUserManage               | Подключено                                                            |
| GET    | /api/v1/admin/users/{id}/                       | —                      | 200 AdminUserDetail               | Подключено                                                            |
| PATCH  | /api/v1/admin/users/{id}/                       | PatchedAdminUserManage | 200 AdminUserManage               | Подключено                                                            |
| POST   | /api/v1/admin/users/{id}/password/              | AdminUserPassword      | 204 без тела                      | Подключено                                                            |
| GET    | /api/v1/client/calls/                           | —                      | 200 PaginatedScheduledCallList    | Подключено, текущие сутки                                             |
| GET    | /api/v1/client/notifications/                   | —                      | 200 PaginatedCallNotificationList | Подключено                                                            |
| GET    | /api/v1/client/resumes/                         | —                      | 200 PaginatedClientResumeReadList | Подключено                                                            |
| GET    | /api/v1/client/resumes/{id}/                    | —                      | 200 ClientResumeRead              | Подключено                                                            |
| GET    | /api/v1/client/resumes/{id}/call/               | —                      | 200 CallRead                      | Подключено                                                            |
| PUT    | /api/v1/client/resumes/{id}/call/               | CallWrite              | 200 CallRead                      | Подключено                                                            |
| POST   | /api/v1/client/resumes/{id}/call-reminder/read/ | —                      | 200 CallRead                      | Подключено                                                            |
| GET    | /api/v1/client/resumes/{id}/note/               | —                      | 200 ResumeNote                    | Подключено                                                            |
| PATCH  | /api/v1/client/resumes/{id}/note/               | PatchedResumeNote      | 200 ResumeNote                    | Подключено                                                            |
| DELETE | /api/v1/client/resumes/{id}/note/               | —                      | 204 без тела                      | Подключено                                                            |
| GET    | /api/v1/client/resumes/{id}/status/             | —                      | 200 ResumeStatus                  | Подключено                                                            |
| PATCH  | /api/v1/client/resumes/{id}/status/             | PatchedResumeStatus    | 200 ResumeStatus                  | Подключено                                                            |
| GET    | /api/v1/cities/                                 | —                      | 200 ClientCityGroups              | Подключено                                                            |
| GET    | /api/v1/client/resumes/new-counts/              | —                      | 200 ResumeNewCounts               | Подключено                                                            |
| POST   | /api/v1/client/resumes/new-counts/ack/          | ResumeCountsAck        | 200 ResumeCountsCheckpoint        | Подключено                                                            |
| POST   | /api/v1/token/                                  | Login                  | 200 TokenPairResponse             | Подключено                                                            |
| POST   | /api/v1/token/refresh/                          | TokenRefreshRequest    | 200 TokenRefreshResponse          | Подключено                                                            |
| POST   | /api/v1/token/verify/                           | TokenVerify            | 200 inline                        | Контракт доступен; отдельный вызов не нужен текущему JWT/refresh flow |
| GET    | /api/v1/users/me/                               | —                      | 200 CurrentUser                   | Подключено                                                            |
