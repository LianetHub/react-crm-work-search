import { describe, expect, it } from 'vitest';
import { messengerTarget, originalResumeUrl } from '@/entities/candidate';
describe('candidate contact destinations', () => {
    it('normalizes international numbers without guessing missing country codes', () => {
        expect(messengerTarget('+380 (50) 123-45-67', 'telegram')).toEqual({
            url: 'https://t.me/+380501234567',
        });
        expect(messengerTarget('+380 (50) 123-45-67', 'whatsapp')).toEqual({
            url: 'https://wa.me/380501234567',
        });
        expect(messengerTarget('+380 (50) 123-45-67', 'viber')).toHaveProperty(
            'error',
        );
        for (const phone of [
            null,
            '',
            '0501234567',
            '+00012345678',
            '+380 •• ••• •• 21',
            '+380501234567?text=x',
            '8880565656565656565656565656565656',
            '+1234567890123456',
            '+3805012345',
        ])
            for (const service of ['telegram', 'whatsapp', 'viber'] as const) {
                expect(messengerTarget(phone, service)).toHaveProperty('error');
            }
    });
    it('opens only supplied HTTP originals and rejects executable URLs and credentials', () => {
        expect(originalResumeUrl('https://example.com/resume/1')).toBe(
            'https://example.com/resume/1',
        );
        for (const value of [
            null,
            undefined,
            '',
            '/resumes/1',
            'javascript:alert(1)',
            'data:text/html,test',
            'https://user:pass@example.com/',
        ])
            expect(originalResumeUrl(value)).toBeUndefined();
    });
});
