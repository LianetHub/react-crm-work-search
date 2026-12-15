import { readPages } from './read-pages';
import type { ClientResumeRead } from '../generated/dto';
import type { WireClient } from '../wire';
import {
    ok,
    type Services,
    type Status,
    type ScheduledCall,
} from '../contracts';
import { candidateRequest, apiSource } from '../query';
import { map, candidate, page, knownSource } from '../mappers';
import { RESUME_STATUS_CODES } from '../types';

const schedulePageTimeoutMs = 15_000;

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
            detail: async (id) =>
                map(
                    await wire('client_resumes_retrieve', { path: { id } }),
                    candidate,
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
                // The API distinguishes an absent note from an inaccessible resume.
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
                    return map(
                        await wire('client_resumes_note_destroy', {
                            path: { id },
                        }),
                        () => '',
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
                // Keep list/card requests responsive while obtaining independent counts.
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
            upcoming: (signal, onProgress) => {
                // call_at is independent of status, comment and reminder read state.
                // Oldest first keeps new publications off the pages already scanned.
                return readPages<ClientResumeRead, ScheduledCall>(
                    (current) => {
                        signal?.throwIfAborted();
                        const timeout = AbortSignal.timeout(
                            schedulePageTimeoutMs,
                        );
                        return wire(
                            'client_resumes_list',
                            {
                                query: {
                                    page: current,
                                    page_size: 100,
                                    ordering: 'oldest',
                                },
                            },
                            signal
                                ? AbortSignal.any([signal, timeout])
                                : timeout,
                        );
                    },
                    (row) => {
                        const dueAt = row.note.call_at;
                        if (!dueAt || Date.parse(dueAt) <= Date.now()) {
                            return undefined;
                        }
                        return {
                            candidateId: row.id,
                            fullName: row.full_name,
                            jobTitle: row.job_title,
                            city: row.residence_city,
                            source: row.source,
                            phone: row.phone,
                            dueAt,
                        };
                    },
                    { concurrency: 3, onProgress },
                );
            },
            scheduled: async ({ page: current, pageSize }) =>
                map(
                    await wire('client_calls_list', {
                        query: { page: current, page_size: pageSize },
                    }),
                    (data) =>
                        page(data, (row) => ({
                            candidateId: row.resume_id,
                            fullName: row.full_name,
                            jobTitle: row.job_title,
                            city: row.residence_city,
                            source: row.source,
                            phone: row.phone,
                            dueAt: row.call_at,
                        })),
                ),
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
            list: async (query = { page: 1, pageSize: 9 }) =>
                map(
                    await wire('client_notifications_list', {
                        query: { page: query.page, page_size: query.pageSize },
                    }),
                    (data) =>
                        page(data, (item) => ({
                            id: String(item.resume_id),
                            candidateId: item.resume_id,
                            kind: 'callback' as const,
                            title: item.full_name || 'Кандидат',
                            body: item.job_title || '',
                            createdAt: item.call_at,
                            dueAt: item.call_at,
                            read: false,
                        })),
                ),
            markRead: async (id) =>
                map(
                    await wire('client_resumes_call_reminder_read_create', {
                        path: { id: Number(id) },
                    }),
                    () => undefined,
                ),
            call: async (id) =>
                map(
                    await wire('client_resumes_call_retrieve', {
                        path: { id },
                    }),
                    (data) => ({
                        dueAt: data.call_at,
                        read: data.call_reminder_read,
                    }),
                ),
            scheduleCallback: async (input) =>
                map(
                    await wire('client_resumes_call_update', {
                        path: { id: input.candidateId },
                        body: { call_at: input.dueAt },
                    }),
                    (data) => ({
                        dueAt: data.call_at,
                        read: data.call_reminder_read,
                    }),
                ),
        },
    };
}
