import type * as DTO from './generated/dto';
import { buildResumeUrl } from '../lib/resume-link';
import {
    unavailable,
    type Candidate,
    type City,
    type CityPatch,
    type Page,
    type Result,
    type Source,
} from './contracts';

export function source(value: DTO.Source373Enum): Source | 'manual' {
    if (value === 'work_ua') {
        return 'work';
    }
    if (value === 'robota_ua') {
        return 'robotaua';
    }

    return 'manual';
}
export const knownSource = (value: 'work_ua' | 'robota_ua'): Source =>
    value === 'work_ua' ? 'work' : 'robotaua';
export const missing = (code: string, reason: string) => async () =>
    unavailable(code, reason);
export const map = <T, U>(
    result: Result<T>,
    convert: (data: T) => U,
): Result<U> =>
    result.kind === 'ok' ? { ...result, data: convert(result.data) } : result;

function duplicate(data: DTO.ClientResumeDuplicate) {
    return { id: data.id, source: source(data.source) };
}
export function candidate(
    data: DTO.ResumeRead | DTO.ClientResumeRead,
): Candidate {
    return {
        id: data.id,
        source: source(data.source),
        externalId: data.external_id,
        originalUrl: buildResumeUrl(source(data.source), data.external_id),
        fullName: data.full_name,
        jobTitle: data.job_title,
        age: data.age,
        photoUrl: data.photo_url,
        phone: data.phone,
        city: data.residence_city,
        searchCityId: data.search_city_id,
        workLocations: data.work_locations,
        experience: data.work_experience,
        education: data.education,
        createdAt: data.created_at,
        filledAt: data.filled_at,
        gender: data.gender,
        claimedAt: data.claimed_at,
        acceptedAt: data.accepted_at,
        isTrash: data.is_trash,
        ...('visible_at' in data ? { visibleAt: data.visible_at } : {}),
        ...('note' in data
            ? {
                  duplicates: {
                      externalId: data.duplicates.external_id.map(duplicate),
                      samePhone:
                          data.duplicates.same_source_phone.map(duplicate),
                      otherPhone:
                          data.duplicates.other_source_phone.map(duplicate),
                  },
                  personal: {
                      comment: data.note.comment,
                      status: data.note.status,
                      statusChangedAt: data.note.status_changed_at,
                      callAt: data.note.call_at,
                      callReminderRead: data.note.call_reminder_read,
                  },
              }
            : {}),
    };
}
export function city(data: DTO.CityRead): City {
    return {
        id: data.id,
        name: data.name,
        isHidden: data.is_hidden,
        sources: {
            work: {
                externalId: data.work_ua_id,
                ageFrom: data.work_ua_age_from,
                ageTo: data.work_ua_age_to,
                enabled: data.work_ua_enabled,
                remote: data.work_ua_remote,
                processedAt: data.work_ua_processed_at,
            },
            robotaua: {
                externalId: data.robota_ua_id,
                ageFrom: data.robota_ua_age_from,
                ageTo: data.robota_ua_age_to,
                enabled: data.robota_ua_enabled,
                remote: data.robota_ua_remote,
                processedAt: data.robota_ua_processed_at,
            },
        },
    };
}
export function cityBody(input: CityPatch): DTO.PatchedCityWriteRequest {
    return {
        name: input.name,
        is_hidden: input.isHidden,
        work_ua_id: input.sources?.work?.externalId,
        work_ua_age_from: input.sources?.work?.ageFrom,
        work_ua_age_to: input.sources?.work?.ageTo,
        work_ua_enabled: input.sources?.work?.enabled,
        work_ua_remote: input.sources?.work?.remote,
        robota_ua_id: input.sources?.robotaua?.externalId,
        robota_ua_age_from: input.sources?.robotaua?.ageFrom,
        robota_ua_age_to: input.sources?.robotaua?.ageTo,
        robota_ua_enabled: input.sources?.robotaua?.enabled,
        robota_ua_remote: input.sources?.robotaua?.remote,
    };
}
export function page<T, U>(
    data: {
        results: T[];
        count: number;
        current_page: number;
        page_size: number;
        total_pages: number;
        items_on_page: number;
        next?: string | null;
        previous?: string | null;
    },
    convert: (row: T) => U,
): Page<U> {
    return {
        items: data.results.map(convert),
        count: data.count,
        page: data.current_page,
        pageSize: data.page_size,
        totalPages: data.total_pages,
        itemsOnPage: data.items_on_page,
        next: data.next,
        previous: data.previous,
    };
}
