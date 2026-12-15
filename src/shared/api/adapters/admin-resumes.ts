import { readPages } from './read-pages';
import type { ResumeRead } from '../generated/dto';
import type { WireClient } from '../wire';
import { ok, unavailable, type Services } from '../contracts';
import { apiSource } from '../query';
import { map, candidate, page } from '../mappers';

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
            list: async (q) => {
                if (q.source && q.cityIds?.length !== 1) {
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

                const load = (current: number, size: number) =>
                    wire('admin_resumes_list', {
                        query: {
                            city_id: q.cityIds,
                            accepted: false,
                            page: current,
                            page_size: size,
                        },
                    });
                if (!q.source) {
                    return map(await load(q.page, q.pageSize), (d) =>
                        page(d, candidate),
                    );
                }
                const site = apiSource(q.source);
                const result = await readPages<ResumeRead>((current) =>
                    load(current, 100),
                );
                return map(result, (rows) => {
                    const matching = rows.filter(
                        (row) =>
                            row.source === site &&
                            row.search_city_id === q.cityIds?.[0] &&
                            !row.accepted_at &&
                            !row.is_trash,
                    );
                    const start = (q.page - 1) * q.pageSize;
                    const items = matching
                        .slice(start, start + q.pageSize)
                        .map(candidate);
                    return {
                        items,
                        count: matching.length,
                        totalPages: Math.ceil(matching.length / q.pageSize),
                        page: q.page,
                        pageSize: q.pageSize,
                        itemsOnPage: items.length,
                    };
                });
            },
            detail: async (id) =>
                map(
                    await wire('admin_resumes_retrieve', { path: { id } }),
                    candidate,
                ),
            edit: async (id, patch) =>
                map(
                    await wire('admin_resumes_partial_update', {
                        path: { id },
                        body: {
                            full_name: patch.fullName,
                            job_title: patch.jobTitle,
                            age: patch.age,
                            gender: patch.gender,

                            photo: patch.photo,
                            phone: patch.phone,
                            search_city_id: patch.searchCityId,
                            residence_city: patch.city,
                            work_locations: patch.workLocations,
                            work_experience: patch.experience,
                            education: patch.education,
                        },
                    }),
                    candidate,
                ),
            purge: async (sources, createdFrom) =>
                map(
                    await wire('admin_resumes_purge_destroy', {
                        body: {
                            source: sources.map(apiSource),
                            created_from: createdFrom,
                        },
                    }),
                    (data) => data.deleted,
                ),
            approve: async (id, phone, gender, photo) =>
                map(
                    await wire('admin_resumes_approve_create', {
                        path: { id },
                        body: { phone, gender, photo },
                    }),
                    candidate,
                ),
            reject: async (id) =>
                map(
                    await wire('admin_resumes_trash_create', { path: { id } }),
                    () => undefined,
                ),
            skip: async (id) =>
                map(
                    await wire('admin_resumes_destroy', { path: { id } }),
                    () => undefined,
                ),
        },
        import: {
            importResume: async (input) => {
                return map(
                    await wire('admin_resumes_import_create', {
                        body: {
                            source: apiSource(input.source),
                            search_city_id: input.searchCityId,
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
                            search_city_id: input.searchCityId,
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
