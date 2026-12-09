import type { CSSProperties } from 'react';
import type {
    TypographyColor,
    TypographyOptions,
    TypographySize,
} from '../model/typography-types';

const SIZES: Record<TypographySize, string> = {
    xs: '0.75rem',
    sm: '1rem',
    md: '1.25rem',
    lg: '1.5rem',
    xl: '1.75rem',
    '2xl': '2rem',
    '3xl': '2.5rem',
};

const COLORS: Record<TypographyColor, string> = {
    inherit: 'inherit',
    default: 'var(--color-text)',
    muted: 'var(--color-text-muted)',
    secondary: 'var(--color-secondary-text)',
    accent: 'var(--color-accent)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    danger: 'var(--color-danger)',
    'on-accent': 'var(--color-on-accent)',
};

export function typographyStyle(
    { size, color, weight, align, lineHeight }: TypographyOptions,
    style?: CSSProperties,
): CSSProperties | undefined {
    if (
        size === undefined &&
        color === undefined &&
        weight === undefined &&
        align === undefined &&
        lineHeight === undefined
    ) {
        return style;
    }

    return {
        ...(size !== undefined ? { fontSize: SIZES[size] } : {}),
        ...(color !== undefined ? { color: COLORS[color] } : {}),
        ...(weight !== undefined ? { fontWeight: weight } : {}),
        ...(align !== undefined ? { textAlign: align } : {}),
        ...(lineHeight !== undefined ? { lineHeight } : {}),
        ...style,
    };
}
