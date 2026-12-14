import spec from '../../scripts/contracts/openapi.json' with { type: 'json' };
import type { Candidate } from '../../src/shared/api/contracts';

// Published documentation examples only; never imported by the application.
export const resumeExample =
    spec.paths['/api/v1/client/resumes/'].get.responses['200'].content[
        'application/json'
    ].examples['Резюме,ОпубликованноеВоВремяПодписки'].value.results[0];
export const candidateExample: Candidate = {
    id: resumeExample.id,
    source: 'work',
    externalId: resumeExample.external_id,
    fullName: resumeExample.full_name,
    jobTitle: resumeExample.job_title,
    age: resumeExample.age,
    photoUrl: resumeExample.photo_url,
    phone: resumeExample.phone,
    city: resumeExample.residence_city,
    searchCityId: resumeExample.search_city_id,
    workLocations: resumeExample.work_locations,
    experience: resumeExample.work_experience,
    education: resumeExample.education,
    createdAt: resumeExample.created_at,
    filledAt: resumeExample.filled_at,
    gender: resumeExample.gender,
    claimedAt: resumeExample.claimed_at,
    acceptedAt: resumeExample.accepted_at,
    visibleAt: resumeExample.visible_at,
    isTrash: resumeExample.is_trash,
};
