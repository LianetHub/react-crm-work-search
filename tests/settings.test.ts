import { it, expect } from 'vitest';
import { resolveRoute, safeReturnTo } from '../src/app/route-map';

it('protects regions and autoload and preserves legacy query/hash', () => {
    expect(
        safeReturnTo('admin', '/admin/settings/autoload?source=robotaua#form'),
    ).toBe('/admin/autoload?source=robotaua#form');
    expect(resolveRoute('/admin/cities', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/regions',
    });
    for (const path of [
        '/admin/settings',
        '/admin/settings/support',
        '/admin/settings/telegram',
    ]) {
        expect(resolveRoute(path, 'admin')).toEqual({
            kind: 'redirect',
            to: '/admin/settings/appearance',
        });
    }
    for (const path of [
        '/admin/autoload',
        '/admin/regions',
        '/admin/settings/appearance',
    ]) {
        expect(resolveRoute(path, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(resolveRoute(path, 'admin').kind).toBe('page');
    }
});
