import { it, expect } from 'vitest';
import {
    supportAddress,
    telegramDestination,
} from '../src/shared/api/settings';
import { resolveRoute, safeReturnTo } from '../src/app/route-map';

it('normalizes contacts and rejects unsafe schemes', () => {
    expect(supportAddress('@support_crm')).toBe('https://t.me/support_crm');
    expect(supportAddress('help@example.com')).toBe('mailto:help@example.com');
    for (const address of [
        'javascript:alert(1)',
        'data:text/plain,x',
        'http://example.com',
        'https://user:pass@example.com',
    ]) {
        expect(supportAddress(address)).toBeUndefined();
    }
    expect(telegramDestination(' @Demo_Channel ')).toBe('@demo_channel');
    expect(telegramDestination('-10012345678')).toBe('-10012345678');
});

it('protects role routes and preserves legacy query/hash', () => {
    expect(safeReturnTo('admin', '/admin/autoload?city=1#form')).toBe(
        '/admin/settings/autoload?city=1#form',
    );
    expect(resolveRoute('/admin/settings', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/settings/telegram',
    });
    expect(resolveRoute('/admin/settings/support', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/settings/telegram',
    });
    for (const tab of ['telegram', 'autoload', 'appearance']) {
        expect(resolveRoute('/admin/settings/' + tab, 'client')).toEqual({
            kind: 'error',
            code: 403,
        });
        expect(resolveRoute('/admin/settings/' + tab, 'admin').kind).toBe(
            'page',
        );
    }
});
