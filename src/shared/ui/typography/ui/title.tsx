import { createElement, type ReactElement } from 'react';
import type { TypographyProps } from '../model/typography-types';
import { typographyStyle } from '../lib/typography-style';

type TitleTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';

export type TitleProps<Tag extends TitleTag = 'h2'> = TypographyProps<Tag>;

export function Title<Tag extends TitleTag = 'h2'>({
    as,
    size,
    color,
    weight,
    align,
    lineHeight,
    className = 'crm-element crm-section-title',
    style,
    ...props
}: TitleProps<Tag>): ReactElement {
    return createElement(as ?? 'h2', {
        ...props,
        className,
        style: typographyStyle(
            { size, color, weight, align, lineHeight },
            style,
        ),
    });
}
