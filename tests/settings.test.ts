import { it, expect } from 'vitest';
import { resolveRoute, safeReturnTo } from '../src/app/route-map';

it('protects regions and autoload and preserves legacy query/hash', () => {
    expect(
        safeReturnTo('admin', '/admin/settings/autoload?source=robotaua#form'),
    ).toBe('/admin/regions?source=robotaua#form');
    for (const path of [
        '/admin/cities',
        '/admin/autoload',
        '/admin/settings/autoload',
    ]) {
        expect(resolveRoute(path, 'admin')).toEqual({
            kind: 'redirect',
            to: '/admin/regions',
        });
        expect(resolveRoute(path, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(safeReturnTo('admin', `${path}?source=robotaua#form`)).toBe(
            '/admin/regions?source=robotaua#form',
        );
    }
    for (const path of [
        '/admin/settings',
        '/admin/settings/support',
        '/admin/settings/telegram',
        '/admin/settings/appearance',
    ]) {
        expect(resolveRoute(path, 'admin')).toEqual({
            kind: 'redirect',
            to: '/admin/resumes',
        });
        expect(resolveRoute(path, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(safeReturnTo('admin', path)).toBe('/admin/resumes');
    }
    for (const path of ['/admin/regions', '/admin/resumes']) {
        expect(resolveRoute(path, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(resolveRoute(path, 'admin').kind).toBe('page');
    }
});
