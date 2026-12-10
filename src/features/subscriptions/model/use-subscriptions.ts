import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { sourceAccess } from '@/entities/subscription';
import type { Source } from '@/shared/api/contracts';

export function useSubscriptions() {
    const { profile } = useServiceSession();

    return useQuery({
        queryKey: ['subscriptions', profile?.id],
        queryFn: () => runtime.services.subscriptions.list(),
        enabled: profile?.role === 'client',
        refetchInterval: 60000,
    });
}
export function useSubscriptionClock() {
    const read = () => new Date().toISOString();
    const [now, setNow] = useState(read);
    useEffect(() => {
        const update = () => setNow(read());
        const timer = window.setInterval(update, 1000);
        window.addEventListener('focus', update);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener('focus', update);
        };
    }, []);

    return now;
}
/** A permission change gets its own list cache; stale rows cannot flash during refetch. */
export function useSourceAccess() {
    const query = useSubscriptions();
    const now = useSubscriptionClock();
    const subscriptions =
        query.data?.kind === 'ok' ? query.data.data : undefined;
    const access = (source: Source) =>
        subscriptions
            ? sourceAccess(
                  subscriptions.find((s) => s.source === source),
                  now,
              )
            : 'unknown';

    return {
        loading: query.isPending,
        key: subscriptions
            ? JSON.stringify(
                  subscriptions.map((s) => [
                      s.source,
                      access(s.source),
                      s.endsAt,
                      s.hasHistory,
                  ]),
              )
            : 'unknown',
        denied: (source: Source | 'manual') =>
            source !== 'manual' &&
            subscriptions !== undefined &&
            access(source) === 'none',
    };
}
