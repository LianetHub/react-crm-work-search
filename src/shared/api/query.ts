import {
    ok,
    unavailable,
    type CandidateQuery,
    type Result,
    type Source,
} from './contracts.ts';
import type { Operations } from './generated/dto';

type CandidateParameters = NonNullable<
    Operations['client_resumes_list']['input']['query']
>;

export type QueryValue =
    | string
    | number
    | boolean
    | readonly (string | number)[]
    | null
    | undefined;

export const apiSource = (source: Source) =>
    source === 'work' ? 'work_ua' : 'robota_ua';

export function serializeQuery(values: Record<string, QueryValue>): string {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(values)) {
        if (value === undefined || value === null) {
            continue;
        }

        const items = Array.isArray(value) ? value : [value];
        for (const item of items) {
            query.append(key, String(item));
        }
    }

    return query.toString();
}

export function candidateRequest(
    query: CandidateQuery,
): Result<CandidateParameters> {
    if (query.q?.trim()) {
        return unavailable('A04', 'Поиск по тексту не описан в текущем API.');
    }

    const pageInvalid = !Number.isInteger(query.page) || query.page < 1;
    const pageSizeInvalid =
        !Number.isInteger(query.pageSize) ||
        query.pageSize < 1 ||
        query.pageSize > 100;

    if (pageInvalid || pageSizeInvalid) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Некорректная пагинация.',
        };
    }

    const data: CandidateParameters = {
        page: query.page,
        page_size: query.pageSize,
    };

    if (query.sources?.length) {
        data.source = query.sources.map(apiSource);
    }
    if (query.cityIds?.length) {
        data.city_id = query.cityIds;
    }
    if (
        query.ageFrom !== undefined &&
        query.ageTo !== undefined &&
        query.ageFrom > query.ageTo
    ) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Минимальный возраст больше максимального.',
        };
    }
    if (query.ageFrom !== undefined) {
        data.age_from = query.ageFrom;
    }
    if (query.ageTo !== undefined) {
        data.age_to = query.ageTo;
    }
    if (query.gender) {
        data.gender = query.gender;
    }
    if (query.statuses?.length) {
        data.status = [...query.statuses];
    }
    if (query.startAt !== undefined) {
        data.start_at = query.startAt;
    }
    if (query.endAt !== undefined) {
        data.end_at = query.endAt;
    }
    if (query.hasNote !== undefined) {
        data.has_note = query.hasNote;
    }
    if (query.ordering !== undefined) {
        data.ordering = query.ordering;
    }

    return ok(data);
}
