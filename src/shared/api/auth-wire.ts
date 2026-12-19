import type { Profile, Role, Source, Subscription } from './contracts';
import type { CurrentUser, ActiveSubscription } from './generated/dto';

export type {
    CurrentUser,
    ActiveSubscription,
    TokenPairResponse as AuthTokenPair,
} from './generated/dto';

/** Temporary product role until API exposes explicit role (A01 / D01). */
export function mapCurrentUserRole(user: CurrentUser): Role {
    if (user.is_staff || user.is_superuser) {
        return 'admin';
    }

    return 'client';
}

export function mapCurrentUserProfile(user: CurrentUser): Profile {
    const first = user.first_name?.trim() ?? '';
    const last = user.last_name?.trim() ?? '';
    const displayName =
        [first, last].filter(Boolean).join(' ') || user.username;
    const activeSuperuser =
        user.is_active === true && user.is_superuser === true;

    return {
        id: String(user.id),
        username: user.username,
        displayName,
        role: mapCurrentUserRole(user),
        canManageAccounts: activeSuperuser,
        canManageParsers: activeSuperuser && user.is_staff === true,
    };
}

const knownSource = (value: ActiveSubscription['source']): Source =>
    value === 'work_ua' ? 'work' : 'robotaua';

/**
 * Stage 31: list from me.active_subscriptions.
 * hasHistory is absent on the wire — never invent D05 history access.
 */
export function mapActiveSubscriptions(
    subscriptions: readonly ActiveSubscription[],
    now: string = new Date().toISOString(),
): Subscription[] {
    const current = Date.parse(now);
    const bySource = new Map<Source, Subscription>();

    for (const item of subscriptions) {
        const source = knownSource(item.source);
        const end = Date.parse(item.ends_at);
        const expired =
            Number.isFinite(end) && Number.isFinite(current) && current >= end;
        const next: Subscription = {
            source,
            state: expired ? 'expired' : 'active',
            endsAt: item.ends_at,
            hasHistory: null,
        };
        const previous = bySource.get(source);
        if (!previous) {
            bySource.set(source, next);
            continue;
        }

        const previousEnd = Date.parse(previous.endsAt ?? '');
        if (
            !Number.isFinite(previousEnd) ||
            (Number.isFinite(end) && end > previousEnd)
        ) {
            bySource.set(source, next);
        }
    }

    return [...bySource.values()];
}
