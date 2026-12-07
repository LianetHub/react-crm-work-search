import { useState } from 'react';
import { FloppyDisk } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Chip } from '@/shared/ui/chip';
import { Message } from '@/shared/ui/message';
import { Calendar } from '@/shared/ui/calendar';
import { Dialog } from '@/shared/ui/dialog';
import { Switch } from '@/shared/ui/switch';
import { SelectField } from '@/shared/ui/select-field';
import { Badge } from '@/shared/ui/badge';
import { Skeleton, SkeletonRow } from '@/shared/ui/skeleton';
import { ResultState } from '@/shared/ui/result-state';
import { TableRow } from '@/shared/ui/data-table';
import { Pagination } from '@/shared/ui/pagination';
import { CommentField } from '@/shared/ui/comment-field';
import { useTheme } from '../app/use-theme';
import './ui-kit.scss';

export function UIKit() {
  const { theme, toggleTheme } = useTheme();
  const [field, setField] = useState('Значение');
  const [selected, setSelected] = useState(true);
  const [date, setDate] = useState<string | null>('2026-12-02');
  const [dialog, setDialog] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [note, setNote] = useState('Напишите результат общения…');
  const [choice, setChoice] = useState('Значение');
  const [pending, setPending] = useState(false);
  const [city, setCity] = useState('Все города');
  return (
    <div className={'crm-element crm-layout kit-page'}>
      <aside className={'crm-element crm-aside kit-toolbar'}>
        <strong className="crm-element crm-emphasis">
          ДЕМО · UI kit · {theme}
        </strong>
        <button
          className="crm-element crm-action crm-control"
          onClick={toggleTheme}
        >
          Сменить тему
        </button>
        <a className="crm-element crm-link" href="/__dev/scenarios">
          Сценарии
        </a>
      </aside>
      <main className={'crm-element crm-main kit-grid'}>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">42:339 · Поле 344</h2>
          <div
            className="crm-element crm-layout"
            data-kit="field"
            style={{ width: 344 }}
          >
            <TextField
              id="kit-field"
              label="Название"
              value={field}
              onChange={setField}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            254:22760 · Личная заметка
          </h2>
          <div
            className="crm-element crm-layout"
            data-kit="textarea"
            style={{ width: 440 }}
          >
            <CommentField
              id="kit-note"
              label="Текст заметки"
              appearance="note"
              value={note}
              onChange={setNote}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">64:2997 · Действие</h2>
          <div
            data-kit="button"
            className={'crm-element crm-layout kit-action'}
          >
            <Button
              variant="primary"
              pending={pending}
              onClick={() => setPending(true)}
              icon={<FloppyDisk className="crm-element crm-icon" size={20} />}
            >
              Действие
            </Button>
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">55:2344 · Фильтр</h2>
          <div className="crm-element crm-layout" data-kit="chip">
            <Chip
              appearance="filter"
              label="Новые"
              isSelected={selected}
              count={33}
              onClick={() => setSelected(!selected)}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">88:6630 · Сообщение</h2>
          <div
            className="crm-element crm-layout"
            data-kit="message"
            style={{ width: 460 }}
          >
            <Message
              tone="danger"
              title="Заголовок"
              text="Описание"
              onClose={() => {}}
            />
          </div>
        </section>
        {(['success', 'warning'] as const).map((tone) => (
          <section className="crm-element crm-section" key={tone}>
            <h2 className="crm-element crm-section-title">
              Сообщение · {tone}
            </h2>
            <div
              className="crm-element crm-layout"
              data-kit={`message-${tone}`}
              style={{ width: 460 }}
            >
              <Message
                tone={tone}
                title="Заголовок"
                text="Описание"
                onClose={() => {}}
              />
            </div>
          </section>
        ))}
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            44:1219 · Переключатель
          </h2>
          <div className="crm-element crm-layout" data-kit="switch">
            <Switch
              checked={enabled}
              onChange={setEnabled}
              label="Автовыгрузка"
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">44:1343 · Выключен</h2>
          <div className="crm-element crm-layout" data-kit="switch-off">
            <Switch
              checked={false}
              onChange={() => {}}
              label="Выключенная автозагрузка"
            />
          </div>
          <div className="crm-element crm-layout" data-kit="chip-inactive">
            <Chip
              appearance="filter"
              label="Новые"
              isSelected={false}
              count={33}
              onClick={() => {}}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">170:24377 · Select</h2>
          <div
            className="crm-element crm-layout"
            data-kit="select"
            style={{ width: 440 }}
          >
            <SelectField
              id="kit-select"
              label="Название"
              value={choice}
              onChange={setChoice}
              options={[
                { value: 'Значение', label: 'Значение' },
                { value: 'Другое', label: 'Другое' },
              ]}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            190:20871 · Список городов
          </h2>
          <div className="crm-element crm-layout" style={{ width: 260 }}>
            <SelectField
              id="kit-city"
              label="Город"
              value={city}
              onChange={setCity}
              menuWidth={260}
              options={['Все города', 'Днепр', 'Киев', 'Львов', 'Одесса'].map(
                (label) => ({
                  value: label,
                  label,
                }),
              )}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            194:20919 · Календарь
          </h2>
          <div className="crm-element crm-layout" data-kit="calendar">
            <Calendar
              mode="day"
              value={date}
              onChange={setDate}
              actionLabel="Применить дату"
              onAction={() => {}}
            />
          </div>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">65:3078 · Диалог</h2>
          <Button variant="secondary" onClick={() => setDialog(true)}>
            Открыть диалог
          </Button>
          <p className="crm-element crm-text">
            Клавиатура, Escape, возврат фокуса
          </p>
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            42:335 · Метка / 55:2338 · Счётчик
          </h2>
          <div className="crm-element crm-layout" data-kit="badge">
            <Badge
              label="Статус"
              variant="tag"
              tone="accent"
              style={{ height: 100 }}
            />
          </div>
          <Badge variant="counter" label="3" />
        </section>
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">Кнопки: состояния</h2>
          <div className={'crm-element crm-layout kit-variants'}>
            <Button variant="primary" disabled>
              Недоступно
            </Button>
            <Button variant="primary" pending>
              Сохранение…
            </Button>
            <Button variant="dangerSoft">Удалить</Button>
            <Button variant="secondary">Отмена</Button>
          </div>
        </section>
        <section className={'crm-element crm-section kit-wide'}>
          <h2 className="crm-element crm-section-title">
            43:564 · Табличная строка
          </h2>
          <div className="crm-element crm-layout" data-kit="row">
            <TableRow
              widths={[460, 180, 220, 360]}
              cells={['Значение', 'Значение', 'Значение', 'Значение']}
            />
          </div>
        </section>
        <section className={'crm-element crm-section kit-wide'}>
          <h2 className="crm-element crm-section-title">
            88:6476 · Строка скелетона
          </h2>
          <div className="crm-element crm-layout" data-kit="skeleton-row">
            <SkeletonRow />
          </div>
        </section>
        <section className={'crm-element crm-section kit-wide'}>
          <h2 className="crm-element crm-section-title">
            88:6485 · Список загрузки
          </h2>
          <div
            className="crm-element crm-layout"
            data-kit="skeleton-list"
            style={{ width: 1268 }}
          >
            <Skeleton variant="list" />
          </div>
        </section>
        {(['card', 'stats', 'form'] as const).map((variant) => (
          <section key={variant} className={'crm-element crm-section kit-wide'}>
            <h2 className="crm-element crm-section-title">
              Загрузка · {variant}
            </h2>
            <div
              className="crm-element crm-layout"
              data-kit={`skeleton-${variant}`}
              style={{ width: 1268 }}
            >
              <Skeleton variant={variant} />
            </div>
          </section>
        ))}
        <section className={'crm-element crm-section kit-wide'}>
          <h2 className="crm-element crm-section-title">
            88:6623 · Результат запроса
          </h2>
          <div
            className="crm-element crm-layout"
            data-kit="result"
            style={{ width: 1268 }}
          >
            <ResultState
              title="Нет данных"
              text="Описание состояния"
              actionLabel="Действие"
              onAction={() => {}}
            />
          </div>
        </section>
        <section className={'crm-element crm-section kit-wide'}>
          <h2 className="crm-element crm-section-title">Пагинация</h2>
          <div
            className="crm-element crm-layout"
            data-kit="pagination"
            style={{ width: 626 }}
          >
            <Pagination
              page={page}
              pageCount={7}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        </section>
      </main>
      {dialog && (
        <Dialog
          icon="warning"
          confirmIcon={
            <FloppyDisk className="crm-element crm-icon" size={20} />
          }
          extraAction={{
            label: 'Не сохранять',
            onClick: () => setDialog(false),
          }}
          title="Сохранить изменения?"
          text="Вы изменили статус или комментарий и переходите к следующему кандидату. Сохраните изменения, чтобы не потерять результат общения."
          cancelLabel="Остаться"
          confirmLabel="Сохранить и перейти"
          onClose={() => setDialog(false)}
          onConfirm={() => setDialog(false)}
        />
      )}
    </div>
  );
}
