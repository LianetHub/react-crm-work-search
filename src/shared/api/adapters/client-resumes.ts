import type { WireClient } from '../wire';
import { ok, unavailable, type Services, type Status } from '../contracts';
import { candidateRequest, apiSource } from '../query';
import { map, missing, candidate, page, knownSource } from '../mappers';
import { RESUME_STATUS_CODES } from '../types';

export function createClientResumesServices(
    wire: WireClient,
): Pick<Services, 'candidates' | 'notifications'> {
    return {
        candidates: {
            list: async (query) => {
                const params = candidateRequest(query);
                if (params.kind !== 'ok') {
                    return params;
                }

                return map(
                    await wire('client_resumes_list', { query: params.data }),
                    (data) => page(data, candidate),
                );
            },
            detail: missing(
                'A06',
                'Полная карточка по ID отсутствует в контракте.',
            ),
            status: async (id) =>
                map(
                    await wire('client_resumes_status_retrieve', {
                        path: { id },
                    }),
                    (data) => data.status,
                ),
            setStatus: async (id, status) =>
                map(
                    await wire('client_resumes_status_partial_update', {
                        path: { id },
                        body: { status },
                    }),
                    (data) => data.status,
                ),
            note: async (id) => {
                const result = await wire('client_resumes_note_retrieve', {
                    path: { id },
                });
                // API 08.12 distinguishes an absent note from an inaccessible resume.
                if (
                    result.kind === 'error' &&
                    result.status === 404 &&
                    result.message === 'Личная заметка не найдена.'
                ) {
                    return ok('');
                }

                return map(result, (data) => data.comment);
            },
            setNote: async (id, text) => {
                if (!text.trim()) {
                    return unavailable(
                        'A15',
                        'API поддерживает сохранение непустой заметки. Удаление заметки пока недоступно.',
                    );
                }

                return map(
                    await wire('client_resumes_note_partial_update', {
                        path: { id },
                        body: { comment: text },
                    }),
                    (data) => data.comment,
                );
            },
            cityOptions: missing(
                'A05',
                'Клиентский справочник городов не описан.',
            ),
            statusCounts: async (query) => {
                const params = candidateRequest({
                    ...query,
                    statuses: undefined,
                    page: 1,
                    pageSize: 1,
                });
                if (params.kind !== 'ok') {
                    return params;
                }
                const entries: [Status, number][] = [];
                // Keep list/card requests responsive while obtaining 22 independent counts.
                const concurrency = 4;
                for (
                    let offset = 0;
                    offset < RESUME_STATUS_CODES.length;
                    offset += concurrency
                ) {
                    const statuses = RESUME_STATUS_CODES.slice(
                        offset,
                        offset + concurrency,
                    );
                    const results = await Promise.all(
                        statuses.map(async (status) => ({
                            status,
                            result: await wire('client_resumes_list', {
                                query: { ...params.data, status: [status] },
                            }),
                        })),
                    );
                    for (const { status, result } of results) {
                        if (result.kind !== 'ok') {
                            return result;
                        }
                        entries.push([status, result.data.count]);
                    }
                }

                return ok(
                    Object.fromEntries(entries) as Record<Status, number>,
                );
            },
        },
        notifications: {
            counts: async () =>
                map(
                    await wire('client_resumes_new_counts_retrieve', {}),
                    (data) => ({
                        asOf: data.as_of,
                        sources: data.sources.map((s) => ({
                            source: knownSource(s.source),
                            count: s.new_count,
                            cities: s.cities.map((c) => ({
                                city: c.residence_city,
                                count: c.new_count,
                            })),
                        })),
                    }),
                ),
            acknowledge: async (source, asOf) =>
                map(
                    await wire('client_resumes_new_counts_ack_create', {
                        body: { source: apiSource(source), as_of: asOf },
                    }),
                    () => undefined,
                ),
            list: missing('A13', 'Endpoint ленты уведомлений отсутствует.'),
            markRead: missing(
                'A13',
                'Прочтение отдельного уведомления не равно ack источника.',
            ),
            scheduleCallback: missing(
                'A22',
                'Напоминание о перезвоне не описано в текущем API.',
            ),
        },
    };
}
