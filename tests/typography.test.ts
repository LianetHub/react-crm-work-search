import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Text, Title } from '../src/shared/ui/typography';

describe('shared typography', () => {
    it('preserves native heading tags, attributes, classes and nested content', () => {
        for (const as of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const) {
            const props = {
                id: 'dialog-title',
                className: 'crm-element existing-title',
                style: { marginBottom: '1rem' },
                children: [
                    'Заголовок ',
                    createElement('span', { key: 'count' }, '12'),
                ],
            };
            expect(
                renderToStaticMarkup(createElement(Title, { as, ...props })),
            ).toBe(renderToStaticMarkup(createElement(as, props)));
        }
    });

    it('preserves paragraphs and inline semantics without adding wrappers or styles', () => {
        for (const as of [
            'p',
            'span',
            'strong',
            'small',
            'em',
            'b',
            'i',
        ] as const) {
            const props = {
                'aria-live': 'polite' as const,
                className: 'crm-element existing-text',
                children: 'Текст',
            };
            expect(
                renderToStaticMarkup(createElement(Text, { as, ...props })),
            ).toBe(renderToStaticMarkup(createElement(as, props)));
        }
    });

    it('applies explicit typography options without leaking them into HTML attributes', () => {
        const html = renderToStaticMarkup(
            createElement(
                Text,
                {
                    as: 'span',
                    size: 'sm',
                    color: 'muted',
                    weight: 600,
                    align: 'center',
                    lineHeight: 1.5,
                },
                'Текст',
            ),
        );
        expect(html).toBe(
            '<span class="crm-element crm-text" style="font-size:1rem;color:var(--color-text-muted);font-weight:600;text-align:center;line-height:1.5">Текст</span>',
        );
    });

    it('keeps native inline styles as the final override', () => {
        const html = renderToStaticMarkup(
            createElement(
                Title,
                {
                    size: 'xl',
                    color: 'accent',
                    style: { fontSize: '2rem', color: 'inherit' },
                },
                'Заголовок',
            ),
        );
        expect(html).toBe(
            '<h2 class="crm-element crm-section-title" style="font-size:2rem;color:inherit">Заголовок</h2>',
        );
    });
});
