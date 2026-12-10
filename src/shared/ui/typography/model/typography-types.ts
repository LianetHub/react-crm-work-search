import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

export type TypographySize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

export type TypographyColor =
    | 'inherit'
    | 'default'
    | 'muted'
    | 'secondary'
    | 'accent'
    | 'success'
    | 'warning'
    | 'danger'
    | 'on-accent';

export interface TypographyOptions {
    size?: TypographySize;
    color?: TypographyColor;
    weight?: CSSProperties['fontWeight'];
    align?: CSSProperties['textAlign'];
    lineHeight?: CSSProperties['lineHeight'];
}

export type TypographyProps<Tag extends keyof JSX.IntrinsicElements> =
    TypographyOptions &
        Omit<ComponentPropsWithRef<Tag>, keyof TypographyOptions | 'as'> & {
            as?: Tag;
        };
