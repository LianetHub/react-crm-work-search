import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import { ToastNotice } from '@/shared/ui/toasts';
import {
  ActivityDesktopView,
  type ActivityRowView,
} from '@/widgets/activity-desktop';
import { Calendar } from '@/shared/ui/calendar';
import { Button } from '@/shared/ui/button';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { activityDesktopStyles as styles } from '@/widgets/activity-desktop/styles';
export function ActivityFixture() {
  const mobile = useNarrowViewport();
  const [params] = useSearchParams(),
    state = params.get('state') ?? 'ready',
    noop = () => {};
  const source = [
    [
      '14:32:18',
      'Ирина, ADM 001',
      'Одобрено вручную',
      'Анна Коваленко, Work.ua, ID R-1024',
    ],
    [
      '14:31:42',
      'Система',
      'Автоодобрение дубля',
      'Резюме R-1023, совпадение с R-981',
    ],
    [
      '14:30:09',
      'Ирина, ADM 001',
      'Добавлен телефон',
      'Резюме R-1024, Work.ua',
    ],
    [
      '14:28:51',
      'Дмитрий, ADM 002',
      'Резюме пропущено',
      'Резюме R-1021, Robota.ua',
    ],
    [
      '14:20:17',
      'Дмитрий, ADM 002',
      'Изменён возраст',
      'От 18–40 до 18–45 лет',
    ],
    [
      '14:18:03',
      'Ирина, ADM 001',
      'Выключен город',
      'Одесса, фильтр автовыгрузки',
    ],
  ];
  const rows: ActivityRowView[] = source.map((r, i) => ({
    id: i + 1,
    time: '02.12.2026 ' + r[0],
    actor: r[1],
    event: r[2],
    object: r[3],
    requestId: 'demo-request-' + (i + 1),
  }));
  const filtered = state === 'filtered';
  const shown = filtered
    ? rows.filter((r) => r.actor.startsWith('Ирина'))
    : rows;
  const deliveryState = state.replace('delivery-', '');
  const deliveryLabel =
    deliveryState === 'unknown'
      ? 'Статус доставки неизвестен'
      : deliveryState === 'delivered'
        ? 'Доставка подтверждена сервисом'
        : deliveryState === 'error'
          ? mobile
            ? 'Логи не доставлены в Telegram'
            : 'Ошибка доставки'
          : 'Структура каналов не настроена';
  const popover =
    state === 'calendar' ? (
      <div className={`crm-element crm-layout ${styles.calendar}`}>
        <Calendar
          mode="range"
          today="2026-12-02"
          maxDate="2026-12-02"
          value={{ from: '2026-12-01', to: '2026-12-02' }}
          onChange={noop}
          actionLabel="Применить период"
          onAction={noop}
        />
      </div>
    ) : ['employees', 'actions'].includes(state) ? (
      <div className={`crm-element crm-layout ${styles.popover}`}>
        {(state === 'employees'
          ? ['Все сотрудники', 'Ирина, ADM 001', 'Дмитрий, ADM 002', 'Система']
          : [
              'Все действия',
              'Одобрено вручную',
              'Автоодобрение дубля',
              'Добавлен телефон',
              'Резюме пропущено',
              'Изменены настройки',
            ]
        ).map((t) => (
          <Button variant="secondary" key={t} onClick={noop}>
            {t}
          </Button>
        ))}
      </div>
    ) : undefined;
  return (
    <Shell
      activePath="/admin/activity"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      <ActivityDesktopView
        state={
          ['loading', 'empty', 'error', 'offline'].includes(state)
            ? (state as 'loading' | 'empty' | 'error' | 'offline')
            : 'ready'
        }
        rows={shown}
        rangeLabel={filtered ? '1–3 из 3 событий' : '1–6 из 284 событий'}
        employeeLabel={filtered ? 'Ирина' : 'Все сотрудники'}
        eventLabel="Все действия"
        today
        popover={popover}
        recentActivity={
          <>
            <p className="crm-element crm-text">
              Ирина, {mobile ? 'сегодня' : 'Сегодня'}, 14:32:18
            </p>
            <p className="crm-element crm-text">
              Дмитрий, {mobile ? 'сегодня' : 'Сегодня'}, 14:28:51
            </p>
          </>
        }
        delivery={
          <>
            <span
              className={`crm-element crm-content ${[styles.status, deliveryState === 'unknown' ? styles.statusUnknown : deliveryState === 'delivered' ? styles.statusDelivered : deliveryState === 'error' ? styles.statusError : ''].join(' ') ?? ''}`}
            >
              {deliveryLabel}
            </span>
            <p className="crm-element crm-text">
              {deliveryState === 'error' && mobile
                ? 'Записи доступны в CRM. Повторную отправку выполняет сервис.'
                : 'События сохраняются в журнале на сайте.'}
            </p>
          </>
        }
        message={
          !mobile && ['delivery', 'delivery-error'].includes(state) ? (
            <ToastNotice
              tone="danger"
              title="Логи не доставлены в Telegram"
              text={
                state === 'delivery'
                  ? 'Записи доступны в CRM. Отправку можно повторить.'
                  : 'Записи доступны в CRM. Доставку повторяет сервис.'
              }
            />
          ) : undefined
        }
        onEmployee={noop}
        onEvent={noop}
        onToday={noop}
        onPeriod={noop}
        onReset={noop}
        onRetry={noop}
        onNext={filtered ? undefined : noop}
      />
    </Shell>
  );
}
