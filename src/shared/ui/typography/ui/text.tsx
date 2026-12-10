import { createElement, type ReactElement } from 'react';
import type { TypographyProps } from '../model/typography-types';
import { typographyStyle } from '../lib/typography-style';

type TextTag = 'p' | 'span' | 'div' | 'strong' | 'small' | 'em' | 'b' | 'i';

export type TextProps<Tag extends TextTag = 'p'> = TypographyProps<Tag>;

export function Text<Tag extends TextTag = 'p'>({
    as,
    size,
    color,
    weight,
    align,
    lineHeight,
    className = 'crm-element crm-text',
    style,
    ...props
}: TextProps<Tag>): ReactElement {
    return createElement(as ?? 'p', {
        ...props,
        className,
        style: typographyStyle(
            { size, color, weight, align, lineHeight },
            style,
        ),
    });
}
