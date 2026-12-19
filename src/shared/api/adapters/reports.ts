import { isAuditEvent } from '../activity';
import type { WireClient } from '../wire';
import { unavailable, type Services } from '../contracts';
import { apiSource } from '../query';
import { map, page, knownSource } from '../mappers';

import type { ResumeStatistics } from '../generated/dto';
function metrics(
    data: Pick<
        ResumeStatistics,
        | 'new_count'
        | 'duplicate_count'
        | 'manually_approved'
        | 'automatically_approved'
        | 'pending_approval'
        | 'total_approved'
    >,
) {
    return {
        newCount: data.new_count,
        duplicateCount: data.duplicate_count,
        manual: data.manually_approved,
        automatic: data.automatically_approved,
        pending: data.pending_approval,
        total: data.total_approved,
    };
}

export function createReportsServices(
    wire: WireClient,
): Pick<Services, 'statistics' | 'audit'> {
    return {
        statistics: {
            read: async (q) => {
                if (
                    !Number.isFinite(Date.parse(q.startAt)) ||
                    !Number.isFinite(Date.parse(q.endAt)) ||
                    Date.parse(q.startAt) >= Date.parse(q.endAt)
                ) {
                    return {
                        kind: 'error',
                        code: 'validation',
                        message: 'Нужен корректный явный интервал.',
                    };
                }

                return map(
                    await wire('admin_resumes_statistics_retrieve', {
                        query: {
                            source:
                                q.source === 'all'
                                    ? 'all'
                                    : apiSource(q.source),
                            start_at: q.startAt,
                            end_at: q.endAt,
                        },
                    }),
                    (d) => ({
                        source:
                            d.source === 'all' ? 'all' : knownSource(d.source),
                        startAt: d.start_at,
                        endAt: d.end_at,
                        ...metrics(d),
                        sources: d.sources.map((row) => ({
                            source: knownSource(row.source),
                            ...metrics(row),
                            cities: row.cities.map((city) => ({
                                id: city.id,
                                name: city.name,
                                ...metrics(city),
                            })),
                        })),
                    }),
                );
            },
        },
        audit: {
            list: async (q) => {
                const event = isAuditEvent(q.event) ? q.event : undefined;
                const objectType = (
                    [
                        'resume',
                        'resume_collection',
                        'city',
                        'parser_instance',
                        'robota_account',
                        'user',
                    ] as const
                ).find((value) => value === q.objectType);
                const hasUnsupportedFilter =
                    (q.event && !event) || (q.objectType && !objectType);
                if (hasUnsupportedFilter) {
                    return unavailable(
                        'A14',
                        'Этот фильтр журнала ещё не описан в API.',
                    );
                }

                return map(
                    await wire('admin_audit_logs_list', {
                        query: {
                            page: q.page,
                            page_size: q.pageSize,
                            start_at: q.startAt,
                            end_at: q.endAt,
                            event,
                            object_type: objectType,
                            object_id: q.objectId,
                            user_id: q.userId,
                            username: q.username,
                            request_id: q.requestId,
                        },
                    }),
                    (d) =>
                        page(d, (row) => ({
                            id: row.id,
                            occurredAt: row.occurred_at,
                            user: row.user,
                            event: row.event,
                            objectType: row.object_type,
                            objectId: row.object_id,
                            requestId: row.request_id,
                            body: row.body,
                        })),
                );
            },
        },
    };
}
