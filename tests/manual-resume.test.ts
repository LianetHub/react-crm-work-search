import { expect, it } from 'vitest';
import {
    emptyManualResume,
    manualResumeInput,
} from '../src/pages/import/model/manual-resume-input';
import { createApiServices } from '../src/shared/api/services';
import { formatPhoneInput, normalizedPhone } from '../src/shared/lib/phone';
import spec from '../scripts/contracts/openapi.json' with { type: 'json' };

const operation = spec.paths['/api/v1/admin/resumes/'].post;
const requestExample =
    operation.requestBody.content['application/json'].examples
        .ДобавлениеРезюмеСоВсемиПолями.value;
const responseExample =
    operation.responses['201'].content['application/json'].examples
        .РезюмеДобавлено.value;

it('sends every manual field from API 14.12 and preserves server-generated response fields', async () => {
    const values = {
        fullName: requestExample.full_name,
        jobTitle: requestExample.job_title,
        phone: requestExample.phone,
        age: String(requestExample.age),
        searchCityId: String(requestExample.search_city_id),
        city: requestExample.residence_city,
        workLocations: requestExample.work_locations,
        experience: requestExample.work_experience,
        education: requestExample.education,
    };
    for (const source of ['work', 'robotaua'] as const) {
        const wireSource = source === 'work' ? 'work_ua' : 'robota_ua';
        const { input, errors } = manualResumeInput(values, source);
        expect(errors).toEqual({});
        const api = createApiServices(async (path, init) => {
            expect(path).toBe('/api/v1/admin/resumes/');
            expect(init?.method).toBe('POST');
            expect(JSON.parse(String(init?.body))).toEqual({
                ...requestExample,
                source: wireSource,
            });
            return Response.json(
                { ...responseExample, source: wireSource },
                { status: 201 },
            );
        });
        expect(await api.import.createManual(input!)).toMatchObject({
            kind: 'ok',
            status: 201,
            data: {
                id: responseExample.id,
                externalId: responseExample.external_id,
                source,
                fullName: values.fullName,
                jobTitle: values.jobTitle,
                phone: values.phone,
                age: 30,
                city: values.city,
                workLocations: values.workLocations,
                experience: values.experience,
                education: values.education,
                photoUrl: null,
                isTrash: false,
                createdAt: responseExample.created_at,
                filledAt: responseExample.filled_at,
                gender: responseExample.gender,
                claimedAt: responseExample.claimed_at,
                acceptedAt: responseExample.accepted_at,
            },
        });
    }
});

it('validates required fields and age without losing nullable fields or zero', () => {
    expect(
        Object.keys(manualResumeInput(emptyManualResume(), 'work').errors),
    ).toEqual(['searchCityId', 'fullName', 'jobTitle', 'phone']);
    const values = {
        ...emptyManualResume(),
        searchCityId: '13',
        fullName: ' Имя ',
        jobTitle: ' Должность ',
        phone: '+1 (202) 555-0123',
    };
    expect(manualResumeInput(values, 'work').input).toMatchObject({
        fullName: 'Имя',
        jobTitle: 'Должность',
        age: null,
        city: null,
        workLocations: null,
        experience: null,
        education: null,
    });
    expect(manualResumeInput({ ...values, age: '0' }, 'work').input?.age).toBe(
        0,
    );
    for (const age of ['-1', '1.5', 'abc', '2147483648']) {
        expect(
            manualResumeInput({ ...values, age }, 'work').errors.age,
        ).toBeTruthy();
    }
});

it('masks phone numbers without losing digits and rejects incomplete input', () => {
    expect(formatPhoneInput('+380 (50) 123-45-67')).toBe('+380 50 123 45 67');
    expect(formatPhoneInput('+1 (202) 555-0123')).toBe('+1 202 555 0123');
    expect(normalizedPhone(formatPhoneInput('+380 (50) 123-45-67'))).toBe(
        '+380501234567',
    );
    expect(normalizedPhone(formatPhoneInput('38050'))).toBeNull();
    expect(formatPhoneInput('1234567890123456').replace(/\D/g, '')).toBe(
        '1234567890123456',
    );
    expect(normalizedPhone(formatPhoneInput('1234567890123456'))).toBeNull();
});
