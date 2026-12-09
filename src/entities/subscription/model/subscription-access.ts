import type { Source, Subscription } from '@/shared/api/contracts';

export const SUBSCRIPTION_TIME_ZONE = 'Europe/Kyiv';

const calendar = new Intl.DateTimeFormat('en-CA', {
    timeZone: SUBSCRIPTION_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

const display = new Intl.DateTimeFormat('ru-RU', {
    timeZone: SUBSCRIPTION_TIME_ZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

function calendarDay(time: number): number {
    const parts = calendar.formatToParts(time);
    const part = (name: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((entry) => entry.type === name)?.value);

    return Date.UTC(part('year'), part('month') - 1, part('day')) / 86400000;
}

/** The API subscription interval has an exclusive end. */
export function subscriptionTiming(subscription: Subscription, now: string) {
    const end = Date.parse(subscription.endsAt ?? '');
    const current = Date.parse(now);
    const valid = Number.isFinite(end) && Number.isFinite(current);
    const expired =
        subscription.state === 'expired' || (valid && current >= end);
    const days = valid ? calendarDay(end) - calendarDay(current) : null;
    const isLiveState =
        subscription.state === 'active' || subscription.state === 'expiring';

    return {
        expired,
        days,
        date: Number.isFinite(end) ? display.format(end) : '',
        expiring:
            !expired && isLiveState && days !== null && days >= 0 && days <= 7,
    };
}

/** Explicit denial wins; an unknown API response never grants access. */
export function sourceAccess(
    subscription: Subscription | undefined,
    now?: string,
): 'active' | 'history' | 'none' | 'unknown' {
    if (!subscription) {
        return 'unknown';
    }

    const isLiveState =
        subscription.state === 'active' || subscription.state === 'expiring';
    const isExpiredNow = Boolean(
        now && subscriptionTiming(subscription, now).expired,
    );

    if (isLiveState && !isExpiredNow) {
        return 'active';
    }

    if (subscription.hasHistory === null) {
        return 'unknown';
    }

    return subscription.hasHistory ? 'history' : 'none';
}

export function deniedSource(
    subscriptions: readonly Subscription[] | undefined,
    source: Source | 'all',
    now: string,
): Source | 'all' | undefined {
    if (!subscriptions) {
        return undefined;
    }

    const allowed = (candidate: Source) =>
        ['active', 'history', 'unknown'].includes(
            sourceAccess(
                subscriptions.find((entry) => entry.source === candidate),
                now,
            ),
        );

    if (source === 'all') {
        return allowed('work') || allowed('robotaua') ? undefined : 'all';
    }

    return allowed(source) ? undefined : source;
}
