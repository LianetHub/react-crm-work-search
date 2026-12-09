import type { WireClient } from '../wire';
import { ok, unavailable, type Services } from '../contracts';
import { apiSource } from '../query';
import { map, missing, candidate, page } from '../mappers';

export function createAdminResumesServices(
    wire: WireClient,
): Pick<Services, 'moderation' | 'import'> {
    return {
        moderation: {
            summary: async (query) => {
                const [pending, statistics] = await Promise.all([
                    query.source
                        ? Promise.resolve(
                              unavailable(
                                  'A17',
                                  'Фильтр source очереди не описан.',
                              ),
                          )
                        : wire('admin_resumes_list', {
                              query: {
                                  accepted: false,
                                  filled: false,
                                  is_trash: false,
                                  page: 1,
                                  page_size: 1,
                              },
                          }),
                    wire('admin_resumes_statistics_retrieve', {
                        query: {
                            source: query.source
                                ? apiSource(query.source)
                                : 'all',
                            start_at: query.startAt,
                            end_at: query.endAt,
                        },
                    }),
                ]);
                if (pending.kind !== 'ok' && statistics.kind !== 'ok') {
                    return statistics;
                }

                return ok({
                    ...(pending.kind === 'ok'
                        ? { pending: pending.data.count }
                        : {}),
                    ...(statistics.kind === 'ok'
                        ? { approvedToday: statistics.data.total_approved }
                        : {}),
                });
            },
            previewPurge: missing(
                'A16',
                'Предварительный состав и токен подтверждения очистки не описаны.',
            ),
            list: async (q) => {
                if (q.source) {
                    return unavailable(
                        'A17',
                        'Фильтр source очереди не описан.',
                    );
                }
                if (q.skipped === true) {
                    return unavailable(
                        'A11',
                        'Выборка пропущенных не описана.',
                    );
                }

                return map(
                    await wire('admin_resumes_list', {
                        query: {
                            accepted: q.accepted,
                            filled: q.filled,
                            is_trash: q.isTrash,
                            page: q.page,
                            page_size: q.pageSize,
                        },
                    }),
                    (d) => page(d, candidate),
                );
            },
            detail: missing(
                'A06',
                'Endpoint полной карточки сотрудника отсутствует.',
            ),
            review: missing(
                'A06/A12',
                'Карточка модерации с версией решения и проверкой дубля не подтверждена сервером.',
            ),
            approve: async (id, phone) =>
                map(
                    await wire('admin_resumes_approve_create', {
                        path: { id },
                        body: { phone },
                    }),
                    candidate,
                ),
            reject: async (id, _revision, comment) => {
                if (comment?.trim()) {
                    return unavailable(
                        'A12',
                        'Комментарий к отклонению не поддерживается сервером. Уберите текст, чтобы продолжить без комментария.',
                    );
                }
                const result = await wire('admin_resumes_destroy', {
                    path: { id },
                });

                return map(result, () => undefined);
            },
            skip: missing('A11', 'Пропуск не описан серверным контрактом.'),
            purge: missing(
                'A16',
                'Параметры и предварительный счётчик purge не подтверждены.',
            ),
        },
        import: {
            importResume: async (input) => {
                return map(
                    await wire('admin_resumes_import_create', {
                        body: {
                            source: apiSource(input.source),
                            external_id: input.externalId,
                            phone: input.phone,
                        },
                    }),
                    (data) => ({
                        kind: 'created' as const,
                        candidate: candidate(data),
                    }),
                );
            },
            createManual: async (input) => {
                if (input.source === 'manual') {
                    return unavailable(
                        'A08',
                        'Источник manual не входит в ResumeCreate; укажите work или robotaua.',
                    );
                }

                return map(
                    await wire('admin_resumes_create', {
                        body: {
                            source: apiSource(input.source),
                            full_name: input.fullName,
                            job_title: input.jobTitle,
                            phone: input.phone,
                            age: input.age,
                            residence_city: input.city,
                            work_locations: input.workLocations,
                            work_experience: input.experience,
                            education: input.education,
                        },
                    }),
                    candidate,
                );
            },
        },
    };
}
