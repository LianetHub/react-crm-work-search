import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPinIcon, WarningIcon } from '@phosphor-icons/react';
import {
  useSubscriptionClock,
  useSubscriptions,
} from '@/features/subscriptions';
import { sourceAccess, subscriptionTiming } from '@/entities/subscription';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import type { CandidateLocation } from '@/app/candidate-location';
import type { CityOption } from '@/shared/api/contracts';
import styles from './candidate-notices.module.scss';
import { useToasts } from '@/shared/ui/toasts';
export function CandidateNotices({
  cities,
  onFilter,
}: {
  cities: CityOption[];
  onFilter: (patch: Partial<CandidateLocation>) => void;
}) {
  const { profile } = useServiceSession(),
    cache = useQueryClient();
  const [ackPending, setAckPending] = useState(false),
    ackBusy = useRef(false);
  const { notify } = useToasts();
  const now = useSubscriptionClock();
  const counts = useQuery({
    queryKey: ['notification-counts', profile?.id],
    queryFn: () => runtime.services.notifications.counts(),
  });
  const subscriptions = useSubscriptions();
  const source =
    counts.data?.kind === 'ok'
      ? counts.data.data.sources.find(
          (item) =>
            item.count > 0 &&
            (subscriptions.data?.kind !== 'ok' ||
              sourceAccess(
                subscriptions.data.data.find((s) => s.source === item.source),
                now,
              ) === 'active'),
        )
      : undefined;
  const incomingCity = source?.cities.find((item) => item.count > 0);
  const city = cities.find((item) => item.residenceCity === incomingCity?.city);
  const count = incomingCity?.count ?? source?.count ?? 0;
  function getNoun(): string {
    if (count % 10 === 1 && count % 100 !== 11) {
      return 'новый кандидат';
    }
    if (
      count % 10 >= 2 &&
      count % 10 <= 4 &&
      !(count % 100 >= 12 && count % 100 <= 14)
    ) {
      return 'новых кандидата';
    }
    return 'новых кандидатов';
  }

  const noun = getNoun();
  const expiring =
    subscriptions.data?.kind === 'ok'
      ? subscriptions.data.data.find(
          (item) => subscriptionTiming(item, now).expiring,
        )
      : undefined;
  const days = expiring?.endsAt ? subscriptionTiming(expiring, now).days : 0;
  async function openArrivals() {
    if (!source || counts.data?.kind !== 'ok' || ackBusy.current) {
      return;
    }
    const asOf = counts.data.data.asOf,
      owner = profile?.id;
    ackBusy.current = true;
    setAckPending(true);
    onFilter({
      source: source.source,
      city: incomingCity?.city || undefined,
      statuses: ['new'],
    });
    try {
      const result = await runtime.services.notifications.acknowledge(
        source.source,
        asOf,
      );
      if (result.kind === 'ok') {
        await cache.invalidateQueries({
          queryKey: ['notification-counts', owner],
        });
      } else {
        notify({
          title: 'Не удалось обновить счётчик',
          text: 'Повторите нажатие.',
          tone: 'danger',
        });
      }
    } catch {
      notify({
        title: 'Не удалось обновить счётчик',
        text: 'Повторите нажатие.',
        tone: 'danger',
      });
    } finally {
      ackBusy.current = false;
      setAckPending(false);
    }
  }
  return (
    <>
      {source && (
        <button
          className={`crm-element crm-action crm-control ${styles.arrivals}`}
          disabled={ackPending}
          onClick={() => void openArrivals()}
        >
          <MapPinIcon className="crm-element crm-icon" size={16} />
          {city?.label ??
            incomingCity?.city ??
            (source.source === 'work' ? 'Work.ua' : 'Robota.ua')}
          , +{count} {noun}
        </button>
      )}
      {expiring && (
        <span className={`crm-element crm-content ${styles.warning}`}>
          <WarningIcon className="crm-element crm-icon" size={16} />
          {expiring.source === 'work' ? 'Work.ua' : 'Robota.ua'} — осталось{' '}
          {days} дн.
        </span>
      )}
    </>
  );
}
