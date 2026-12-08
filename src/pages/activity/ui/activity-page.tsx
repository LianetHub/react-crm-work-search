import { Text } from '@/shared/ui/typography';
import { useAnchoredPanel, useNarrowViewport } from '@/shared/lib/hooks';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { Button } from '@/shared/ui/button';
import { Calendar, type CalendarRange } from '@/shared/ui/calendar';
import { TelegramDeliveryPanel } from '@/features/settings';
import {
  activityLocation,
  activityPeriod,
  activityUrl,
  AUDIT_EVENT_LABELS,
  eventLabel,
  auditTime,
  auditObject,
  type ActivitySelection,
} from '@/shared/api/activity';
import { kyivDate } from '@/shared/lib/statistics-period';
import { ActivityDesktopView } from '@/widgets/activity-desktop';
import { activityDesktopStyles as styles } from '@/widgets/activity-desktop/styles';
const snapshotTime = () => new Date().toISOString();
export function ActivityPage() {
  const { search } = useLocation();
  return <ActivityRequest key={search} search={search} />;
}
function ActivityRequest({ search }: { search: string }) {
  const selection = activityLocation(search);
  const navigate = useNavigate();
  const { profile } = useServiceSession();
  const mobile = useNarrowViewport();

  const [now, setNow] = useState(snapshotTime);
  const [popup, setPopup] = useState<'event' | 'calendar' | null>(null);
  const [draft, setDraft] = useState<CalendarRange>({ from: null, to: null });
  const [draftError, setDraftError] = useState<string>();

  const trigger = useRef<HTMLElement | null>(null);
  const area = useRef<HTMLDivElement>(null);

  const popupStyle = useAnchoredPanel(
    trigger,
    area,
    !mobile && popup,
    '[data-activity]',
  );

  const period = activityPeriod(selection, now);
  const range = period.kind === 'ok' ? period.data : undefined;

  const list = useQuery({
    queryKey: ['audit', profile?.id, selection, range],
    enabled: profile?.role === 'admin' && Boolean(range),
    retry: false,
    queryFn: () =>
      runtime.services.audit.list({
        ...selection,
        ...range,
        page: selection.page ?? 1,
        pageSize: 6,
      }),
  });
  const change = (patch: ActivitySelection) =>
    navigate(activityUrl({ ...selection, ...patch, page: patch.page ?? 1 }));
  const refresh = () => {
    setNow(snapshotTime());
    void list.refetch();
  };
  function close() {
    setPopup(null);
    trigger.current?.focus();
  }
  function open(kind: typeof popup) {
    if (popup === kind) {
      close();
      return;
    }
    trigger.current = document.activeElement as HTMLElement;
    setDraft({
      from: selection.from ?? kyivDate(now),
      to: selection.to ?? kyivDate(now),
    });
    setDraftError(undefined);
    setPopup(kind);
  }
  useEffect(() => {
    if (!popup) {
      return;
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setPopup(null);
        trigger.current?.focus();
      }
    }
    function outside(e: PointerEvent) {
      if (
        e.target instanceof Node &&
        !area.current?.contains(e.target) &&
        !trigger.current?.contains(e.target)
      ) {
        setPopup(null);
      }
    }
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, [popup]);
  useEffect(() => {
    if (popup && popup !== 'calendar') {
      area.current?.querySelector<HTMLButtonElement>('[role=option]')?.focus();
    }
  }, [popup]);
  useEffect(() => {
    const focus = () => setNow(snapshotTime());
    const timer = window.setInterval(() => {
      const next = snapshotTime();
      if (kyivDate(next) !== kyivDate(now)) {
        setNow(next);
      }
    }, 1000);
    window.addEventListener('focus', focus);
    return () => {
      window.removeEventListener('focus', focus);
      window.clearInterval(timer);
    };
  }, [now]);
  const data = list.data?.kind === 'ok' ? list.data.data : undefined;
  function getState():
    | 'error'
    | 'loading'
    | 'unavailable'
    | 'offline'
    | 'ready'
    | 'empty' {
    if (period.kind !== 'ok') {
      return 'error';
    }
    if (list.isPending || list.isFetching) {
      return 'loading';
    }
    if (list.data?.kind === 'unavailable') {
      return 'unavailable';
    }
    if (list.data?.kind === 'error' && list.data.code === 'network') {
      return 'offline';
    }
    if (list.isError || list.data?.kind === 'error') {
      return 'error';
    }
    if (data?.items.length) {
      return 'ready';
    }
    return 'empty';
  }

  const state = getState();
  const rows = (data?.items ?? []).map((e) => ({
    id: e.id,
    time: auditTime(e.occurredAt),
    actor: e.user?.username ?? '',
    event: eventLabel(e.event),
    object: auditObject(e),
    requestId: e.requestId,
    target:
      e.target?.kind === 'resume' ? '/admin/resumes/' + e.target.id : undefined,
  }));
  function getErrorText() {
    if (period.kind === 'error') {
      return period.message;
    }
    if (list.data?.kind === 'unavailable') {
      return list.data.reason;
    }
    return undefined;
  }

  const errorText = getErrorText();
  const delivery = <TelegramDeliveryPanel link compact />;
  function renderFilterPopover() {
    if (popup === 'calendar') {
      return (
        <div
          ref={area}
          style={popupStyle}
          className={`crm-element crm-layout ${styles.calendar}`}
          role="dialog"
          aria-label="Выбор периода"
        >
          <Calendar
            mode="range"
            today={kyivDate(now)}
            maxDate={kyivDate(now)}
            value={draft}
            onChange={(v) => {
              setDraft(v);
              setDraftError(undefined);
            }}
            autoFocus
            onClose={close}
            actionLabel="Применить период"
            onAction={() => {
              const result = activityPeriod(
                { from: draft.from ?? '', to: draft.to ?? '' },
                now,
              );
              if (result.kind === 'error') {
                setDraftError(result.message);
                return;
              }
              const isToday =
                draft.from === kyivDate(now) && draft.to === kyivDate(now);
              change({
                from: isToday ? undefined : draft.from!,
                to: isToday ? undefined : draft.to!,
              });
              close();
            }}
          />
          {draftError && (
            <Text as="p" className="crm-element crm-text" role="alert">
              {draftError}
            </Text>
          )}
        </div>
      );
    }
    if (popup) {
      return (
        <div
          ref={area}
          style={popupStyle}
          className={`crm-element crm-layout ${styles.popover}`}
          role="listbox"
          aria-label="Тип действия"
          onKeyDown={(e) => {
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
              return;
            }
            e.preventDefault();
            const buttons = [
                ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
                  '[role=option]',
                ),
              ],
              i = buttons.indexOf(document.activeElement as HTMLButtonElement);
            function getNextActionIndex() {
              switch (e.key) {
                case 'Home':
                  return 0;
                case 'End':
                  return buttons.length - 1;
                default:
                  return (
                    (i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
                    buttons.length
                  );
              }
            }

            buttons[getNextActionIndex()]?.focus();
          }}
        >
          {[['', 'Все действия'], ...Object.entries(AUDIT_EVENT_LABELS)].map(
            ([value, label]) => (
              <Button
                key={value}
                role="option"
                aria-selected={(selection.event ?? '') === value}
                variant="secondary"
                onClick={() => {
                  change({ event: value || undefined });
                  close();
                }}
              >
                {label}
              </Button>
            ),
          )}
        </div>
      );
    }
    return undefined;
  }

  const popover = renderFilterPopover();
  return (
    <ActivityDesktopView
      state={state}
      rows={rows}
      rangeLabel={
        data?.count
          ? (data.page - 1) * 6 +
            1 +
            '–' +
            Math.min(data.page * 6, data.count) +
            ' из ' +
            data.count +
            ' событий'
          : '0 событий'
      }
      eventLabel={
        selection.event ? eventLabel(selection.event) : 'Все действия'
      }
      today={!selection.from && !selection.to}
      periodButtonLabel={
        selection.from
          ? selection.from.split('-').reverse().join('.') +
            (selection.to && selection.to !== selection.from
              ? ' — ' + selection.to.split('-').reverse().join('.')
              : '')
          : 'Сегодня'
      }
      periodLabel={
        selection.from
          ? selection.from.split('-').reverse().join('.') +
            ' — ' +
            (selection.to ?? '').split('-').reverse().join('.') +
            ' · Europe/Kyiv'
          : 'Сегодня · Europe/Kyiv'
      }
      delivery={delivery}
      errorText={errorText}
      popover={popover}
      onEvent={() => open('event')}
      onPeriod={() => open('calendar')}
      onToday={() => open('calendar')}
      onReset={() => navigate('/admin/activity')}
      onRetry={refresh}
      onPrevious={
        (selection.page ?? 1) > 1
          ? () => change({ page: (selection.page ?? 1) - 1 })
          : undefined
      }
      onNext={
        data && data.page < data.totalPages
          ? () => change({ page: data.page + 1 })
          : undefined
      }
    />
  );
}
