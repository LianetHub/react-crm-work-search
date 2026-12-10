import { it, expect } from 'vitest';
import { resolveRoute, safeReturnTo } from '../src/app/route-map';

it('protects role routes and preserves legacy query/hash', () => {
    expect(safeReturnTo('admin', '/admin/autoload?city=1#form')).toBe(
        '/admin/settings/autoload?city=1#form',
    );
    expect(resolveRoute('/admin/settings', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/settings/autoload',
    });
    expect(resolveRoute('/admin/settings/support', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/settings/autoload',
    });
    for (const tab of ['autoload', 'appearance']) {
        expect(resolveRoute('/admin/settings/' + tab, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(resolveRoute('/admin/settings/' + tab, 'admin').kind).toBe(
            'page',
        );
    }
});
