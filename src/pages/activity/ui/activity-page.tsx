import { useAnchoredPanel } from '@/app/use-anchored-panel';
import { ArrowClockwise } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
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
  const [popup, setPopup] = useState<'employee' | 'event' | 'calendar' | null>(
    null,
  );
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
  const employees = useQuery({
    queryKey: ['audit-employees', profile?.id],
    enabled: profile?.role === 'admin',
    queryFn: () => runtime.services.audit.employees(),
    retry: false,
  });
  const summary = useQuery({
    queryKey: ['audit-summary', profile?.id],
    enabled: profile?.role === 'admin',
    queryFn: () => runtime.services.audit.summary(),
    retry: false,
  });
  const change = (patch: ActivitySelection) =>
    navigate(activityUrl({ ...selection, ...patch, page: patch.page ?? 1 }));
  const refresh = () => {
    setNow(snapshotTime());
    void list.refetch();
    void summary.refetch();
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
  }, [popup, employees.data]);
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
  const staff = employees.data?.kind === 'ok' ? employees.data.data : [],
    details = summary.data?.kind === 'ok' ? summary.data.data : undefined;
  const data = list.data?.kind === 'ok' ? list.data.data : undefined;
  const state =
    period.kind !== 'ok'
      ? 'error'
      : list.isPending || list.isFetching
        ? 'loading'
        : list.data?.kind === 'unavailable'
          ? 'unavailable'
          : list.data?.kind === 'error' && list.data.code === 'network'
            ? 'offline'
            : list.isError || list.data?.kind === 'error'
              ? 'error'
              : data?.items.length
                ? 'ready'
                : 'empty';
  const rows = (data?.items ?? []).map((e) => ({
    id: e.id,
    time: auditTime(e.occurredAt),
    actor: e.user
      ? (staff.find((a) => a.username === e.user!.username)?.displayName ??
        e.user.username)
      : 'Система',
    event: eventLabel(e.event),
    object: auditObject(e),
    requestId: e.requestId,
    target:
      e.target?.kind === 'resume' ? '/admin/resumes/' + e.target.id : undefined,
  }));
  const errorText =
    period.kind === 'error'
      ? period.message
      : list.data?.kind === 'unavailable'
        ? list.data.reason
        : undefined;
  const recent = details ? (
    <>
      {details.recent.length ? (
        details.recent.slice(0, 2).map((r) => (
          <p className="crm-element crm-text" key={r.user.id}>
            {r.user.displayName}, {auditTime(r.occurredAt)}
          </p>
        ))
      ) : (
        <p className="crm-element crm-text">
          Активность пока не зарегистрирована
        </p>
      )}
    </>
  ) : (
    <>
      <p className="crm-element crm-text">
        {summary.isPending
          ? 'Загружаем активность…'
          : 'Последняя активность недоступна'}
      </p>
      <Button
        variant="primary"
        disabled={summary.isFetching}
        icon={
          <ArrowClockwise
            className="crm-element crm-icon"
            data-refresh-icon
            size={20}
          />
        }
        onClick={() => void summary.refetch()}
      >
        Обновить статус
      </Button>
    </>
  );
  const delivery = <TelegramDeliveryPanel link compact />;
  const popover =
    popup === 'calendar' ? (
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
          <p className="crm-element crm-text" role="alert">
            {draftError}
          </p>
        )}
      </div>
    ) : popup ? (
      <div
        ref={area}
        style={popupStyle}
        className={`crm-element crm-layout ${styles.popover}`}
        role="listbox"
        aria-label={popup === 'event' ? 'Тип действия' : 'Сотрудник'}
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
          buttons[
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? buttons.length - 1
                : (i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
                  buttons.length
          ]?.focus();
        }}
      >
        {popup === 'event' ? (
          [['', 'Все действия'], ...Object.entries(AUDIT_EVENT_LABELS)].map(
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
          )
        ) : (
          <>
            <Button
              role="option"
              aria-selected={!selection.username && !selection.system}
              variant="secondary"
              onClick={() => {
                change({ username: undefined, system: undefined });
                close();
              }}
            >
              Все сотрудники
            </Button>
            {staff.map((a) => (
              <Button
                role="option"
                aria-selected={selection.username === a.username}
                key={a.id}
                variant="secondary"
                onClick={() => {
                  change({ username: a.username, system: undefined });
                  close();
                }}
              >
                {a.displayName}
              </Button>
            ))}
            <Button
              role="option"
              aria-selected={Boolean(selection.system)}
              variant="secondary"
              onClick={() => {
                change({ username: undefined, system: true });
                close();
              }}
            >
              Система
            </Button>
            {employees.data?.kind !== 'ok' && (
              <p className="crm-element crm-text">
                {employees.isPending
                  ? 'Загружаем сотрудников…'
                  : 'Справочник сотрудников недоступен'}{' '}
                <button
                  className="crm-element crm-action crm-control"
                  onClick={() => void employees.refetch()}
                >
                  Повторить
                </button>
              </p>
            )}
          </>
        )}
      </div>
    ) : undefined;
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
      employeeLabel={
        selection.system
          ? 'Система'
          : (staff.find((s) => s.username === selection.username)
              ?.displayName ??
            selection.username ??
            'Все сотрудники')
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
      recentActivity={recent}
      delivery={delivery}
      errorText={errorText}
      popover={popover}
      onEmployee={() => open('employee')}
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
