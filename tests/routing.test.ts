import { describe, expect, it } from 'vitest';
import { resolveRoute, safeReturnTo, homeFor } from '../src/app/route-map';
import {
    candidateUrl,
    parseCandidateLocation,
    changeCandidateFilters,
} from '../src/app/candidate-location';

describe('role routes and safe return URLs', () => {
    it('recognizes unknown URLs before the session supplies a role', () => {
        for (const path of [
            '/admin/statifdsdf',
            '/app/missing',
            '/missing',
            '/admin/resumes/0',
            '/app/candidates/9007199254740992',
        ]) {
            for (const role of [undefined, 'admin', 'client'] as const) {
                expect(resolveRoute(path, role)).toEqual({
                    kind: 'error',
                    code: 404,
                });
            }
        }
        expect(resolveRoute('/admin/statistics')).toEqual({
            kind: 'page',
            page: 'statistics',
        });
        expect(resolveRoute('/app/candidates/123')).toEqual({
            kind: 'page',
            page: 'candidate',
            id: 123,
        });
        expect(resolveRoute('/admin/queue')).toEqual({
            kind: 'redirect',
            to: '/admin/resumes',
        });
        expect(resolveRoute('/')).toEqual({ kind: 'redirect', to: '/login' });
    });
    it('covers both cabinets, static import/new before numeric detail, and legacy aliases', () => {
        expect(resolveRoute('/admin/accounts/new', 'admin')).toEqual({
            kind: 'page',
            page: 'account-new',
        });
        expect(resolveRoute('/admin/resumes/import', 'admin')).toEqual({
            kind: 'page',
            page: 'import',
        });
        expect(resolveRoute('/app/candidates/123', 'client')).toEqual({
            kind: 'page',
            page: 'candidate',
            id: 123,
        });
        expect(resolveRoute('/admin/queue', 'admin')).toEqual({
            kind: 'redirect',
            to: '/admin/resumes',
        });
        expect(resolveRoute('/client/candidates', 'client')).toEqual({
            kind: 'redirect',
            to: '/app/candidates',
        });
        expect(resolveRoute('/admin', 'admin')).toEqual({
            kind: 'redirect',
            to: '/admin/resumes',
        });
    });
    it('keeps forbidden/unknown paths as errors instead of guessing destinations', () => {
        expect(resolveRoute('/admin/accounts', 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(resolveRoute('/app/candidates', 'admin')).toEqual({
            kind: 'error',
            code: 403,
        });
        for (const path of [
            '/unknown',
            '/app/candidates/x',
            '/app/candidates/0',
            '/app/other',
        ])
            expect(resolveRoute(path, 'client')).toEqual({
                kind: 'error',
                code: 404,
            });
    });
    it('rejects external, disguised, wrong-role and unknown next addresses', () => {
        for (const path of [
            'https://evil.example',
            '//evil.example',
            '/\\evil.example',
            '/%5cevil.example',
            '/admin/resumes',
            '/login',
            '/app/unknown',
            '/app/candidates\n',
        ])
            expect(safeReturnTo('client', path)).toBe(homeFor('client'));
        expect(
            safeReturnTo(
                'client',
                '/app/candidates/42?source=work&city=dnipro',
            ),
        ).toBe('/app/candidates/42?source=work&city=dnipro');
    });
});

describe('D14 candidate URL state', () => {
    it('round-trips filters and selection while dropping the retired text search', () => {
        const state = parseCandidateLocation(
            '?source=work&status=new&status=no_answer&city=12&city=13&q=%D0%90%D0%BD%D0%BD%D0%B0&page=3&pageSize=20&selected=42&view=carousel',
        );
        expect(state).toMatchObject({
            source: 'work',
            statuses: ['new', 'no_answer'],
            cityIds: [12, 13],
            page: 3,
            pageSize: 20,
            selected: 42,
            view: 'carousel',
        });
        expect(
            parseCandidateLocation(candidateUrl(state).split('?')[1]),
        ).toEqual(state);
        expect(candidateUrl(state, 42)).toContain(
            '/app/candidates/42?source=work',
        );
        expect(candidateUrl(state, 42)).not.toContain('selected=');
        expect(candidateUrl(state)).not.toContain('q=');
        expect(state).not.toHaveProperty('q');
    });
    it('defaults to all statuses and sanitizes invalid values', () => {
        expect(
            parseCandidateLocation(
                '?source=work_ua&status=unknown&page=-5&pageSize=nan&selected=-1&view=bad',
            ),
        ).toEqual({
            source: 'all',
            statuses: [],
            page: 1,
            pageSize: 5,
            view: 'list',
        });
        expect(
            parseCandidateLocation('?status=no_answer&status=new&status=new')
                .statuses,
        ).toEqual(['new', 'no_answer']);
    });
    it('resets page and selection when filters change', () => {
        const state = parseCandidateLocation(
            '?source=work&city=12&city=13&q=test&page=5&selected=42',
        );
        expect(
            changeCandidateFilters(state, { source: 'robotaua' }),
        ).toMatchObject({
            source: 'robotaua',
            page: 1,
            selected: undefined,
            cityIds: [12, 13],
        });
    });
});
