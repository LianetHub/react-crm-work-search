import type { ModerationReview } from '@/shared/api/contracts';
import type { ReviewState } from './types';

export interface ModerationViewState {
    busy: boolean;
    processed: boolean;
    hasContent: boolean;
    name: string;
}

export function getModerationViewState(
    state: ReviewState,
    review: ModerationReview | undefined,
): ModerationViewState {
    const busy = state === 'saving' || state === 'skipping';
    const processed = state === 'conflict' || state === 'automatic';
    const hasContent =
        review !== undefined &&
        (
            [
                'ready',
                'invalid',
                'saving',
                'saveerror',
                'skipping',
                'skiperror',
            ] as ReviewState[]
        ).includes(state);
    const name = review?.candidate.fullName ?? 'Имя не указано';

    return { busy, processed, hasContent, name };
}

export function getStatusBadgeLabel(
    state: ReviewState,
    processed: boolean,
    skipped: boolean | undefined,
): string {
    if (state === 'automatic') {
        return 'Автоматически';
    }

    if (processed) {
        return 'Уже обработано';
    }

    if (skipped) {
        return 'Пропущено';
    }

    return 'Ожидает проверки';
}

export function getPositionText(
    processed: boolean,
    position: number | null | undefined,
    total: number | undefined,
    hasReview: boolean,
): string {
    if (processed) {
        return 'Данные изменились';
    }

    if (position) {
        return `Резюме ${position} из ${total ?? '?'}`;
    }

    if (hasReview) {
        return 'Вне текущей выборки';
    }

    return 'Загрузка данных';
}

export type ResultStateAction = 'next' | 'back' | 'retry';

export interface ResultStateButtonConfig {
    actionLabel: string;
    actionIconPosition: 'start' | 'end';
    /** null — иконки нет, 'arrow' — ArrowRight, 'refresh' — ArrowClockwise */
    actionIcon: 'arrow' | 'refresh' | null;
}

export function getResultStateAction(
    state: ReviewState,
    processed: boolean,
): ResultStateAction {
    if (processed) {
        return 'next';
    }

    if (state === 'missing') {
        return 'back';
    }

    return 'retry';
}

export function getResultStateButtonConfig(
    state: ReviewState,
    processed: boolean,
): ResultStateButtonConfig {
    if (processed) {
        return {
            actionLabel: 'К следующему резюме',
            actionIconPosition: 'end',
            actionIcon: 'arrow',
        };
    }

    if (state === 'missing') {
        return {
            actionLabel: 'К очереди',
            actionIconPosition: 'start',
            actionIcon: null,
        };
    }

    return {
        actionLabel: 'Повторить загрузку',
        actionIconPosition: 'start',
        actionIcon: 'refresh',
    };
}

export interface ToastConfig {
    title: string;
    text: string;
    tone: 'warning' | 'danger';
}

export function getToastConfig(
    state: ReviewState,
    narrow: boolean,
    error: string | undefined,
): ToastConfig | null {
    const isInvalid = state === 'invalid';
    const isOperationState = (
        ['saveerror', 'skiperror'] as ReviewState[]
    ).includes(state);

    if (isInvalid && !narrow) {
        return null;
    }

    if (!isInvalid && !isOperationState) {
        return null;
    }

    let title: string;

    if (isInvalid) {
        title = 'Проверьте номер телефона';
    } else {
        title = 'Решение не сохранено';
    }

    const text = isInvalid
        ? 'Укажите полный номер с кодом страны'
        : (error ?? 'Попробуйте ещё раз позже.');

    const tone: 'warning' | 'danger' =
        isInvalid && narrow ? 'warning' : 'danger';

    return { title, text, tone };
}
