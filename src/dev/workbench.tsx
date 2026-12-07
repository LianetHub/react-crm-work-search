import { useRef, useState } from 'react';
import { runtime } from '../app/runtime';
import { useTheme } from '../app/use-theme';
import type { Candidate, Page, Profile, Result } from '@/shared/api/contracts';
import type { Scenario } from '../shared/mocks/services';
import { candidateScenarios } from './scenarios';
import './workbench.scss';

export function Workbench() {
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [result, setResult] = useState<Result<Page<Candidate>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [scenario, setScenario] = useState<Scenario>('success');
  const [note, setNote] = useState('');
  const [noteResult, setNoteResult] = useState('');
  const version = useRef(0);
  async function load(next = scenario) {
    const request = ++version.current;
    runtime.mock?.setScenario('candidates.list', next);
    setScenario(next);
    setLoading(true);
    setResult(null);
    const response = await runtime.services.candidates.list({
      page: 1,
      pageSize: 5,
    });
    if (request === version.current) {
      setResult(response);
      setLoading(false);
    }
  }
  async function login(username: 'client' | 'admin') {
    const response = await runtime.services.auth.login(username, 'demo');
    if (response.kind !== 'ok') {
      setResult(response);
      return;
    }
    setProfile(response.data);
    const saved = await runtime.services.candidates.note(1);
    setNote(saved.kind === 'ok' ? saved.data : '');
    setNoteResult('');
    await load('success');
  }
  function reset() {
    version.current++;
    runtime.mock?.reset();
    setProfile(null);
    setResult(null);
    setLoading(false);
    setNote('');
    setNoteResult('');
    setScenario('success');
  }
  async function saveNote() {
    if (!note.trim() && !window.confirm('Очистить личную заметку?')) {
      return;
    }
    const response = await runtime.services.candidates.setNote(1, note);
    setNoteResult(
      response.kind === 'ok'
        ? 'Сохранено'
        : response.kind === 'unavailable'
          ? response.reason
          : response.message,
    );
  }
  const active = candidateScenarios.find((s) => s.value === scenario)!;
  return (
    <div className={'crm-element crm-layout workbench'}>
      <aside
        className={'crm-element crm-aside workbench-tools'}
        aria-label="Панель разработчика"
      >
        <strong className="crm-element crm-emphasis" data-testid="data-mode">
          {runtime.mode === 'mock'
            ? 'ДЕМО · данные в памяти'
            : 'API · демоданные отключены'}
        </strong>
        <p className="crm-element crm-text">
          Stage 03 · проверочный стенд, без утверждения соответствия Figma
        </p>
        <p className="crm-element crm-text">
          Часы: {runtime.mock?.now() ?? 'Серверные'}
        </p>
        <button
          className="crm-element crm-action crm-control"
          onClick={toggleTheme}
        >
          Тема: {theme}
        </button>
        {runtime.mock && (
          <>
            <button
              className="crm-element crm-action crm-control"
              onClick={() => void login('client')}
            >
              Войти как клиент
            </button>
            <button
              className="crm-element crm-action crm-control"
              onClick={() => void login('admin')}
            >
              Войти как администратор
            </button>
            <button
              className="crm-element crm-action crm-control"
              onClick={reset}
            >
              Сбросить демо
            </button>
            <label className="crm-element crm-label">
              Сценарий списка
              <select
                className="crm-element crm-select crm-control"
                aria-label="Сценарий списка"
                value={scenario}
                disabled={!profile}
                onChange={(event) => void load(event.target.value as Scenario)}
              >
                {candidateScenarios.map((s) => (
                  <option
                    className="crm-element crm-option"
                    key={s.value}
                    value={s.value}
                  >
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="crm-element crm-action crm-control"
              onClick={() => runtime.mock?.release('candidates.list')}
              disabled={!loading}
            >
              Завершить ожидание
            </button>
          </>
        )}
        <p className="crm-element crm-text">
          Связанные case ID:{' '}
          {active.cases.join(', ') || 'Дополнительная проверка адаптера'}
        </p>
        <p className="crm-element crm-text">
          Вёрстка этих кадров остаётся planned до этапов экранов.
        </p>
        <a className="crm-element crm-link" href="/">
          Приложение
        </a>
      </aside>
      <main
        className={'crm-element crm-main workbench-preview'}
        data-screenshot-region
      >
        <header className="crm-element crm-header">
          <h1 className="crm-element crm-title">Галерея сценариев</h1>
          <p className="crm-element crm-text" data-testid="session">
            {profile?.displayName ?? 'Гость'}
          </p>
        </header>
        {loading && (
          <p className="crm-element crm-text" role="status">
            Загрузка…
          </p>
        )}
        {result?.kind === 'error' && (
          <div className="crm-element crm-layout" role="alert">
            {result.status ?? result.code}: {result.message}
            <button
              className="crm-element crm-action crm-control"
              onClick={() => void load('success')}
            >
              Повторить успешно
            </button>
          </div>
        )}
        {result?.kind === 'unavailable' && (
          <div className="crm-element crm-layout" role="alert">
            {result.capability}: {result.reason}
          </div>
        )}
        {result?.kind === 'ok' && (
          <section className="crm-element crm-section">
            <h2 className="crm-element crm-section-title">
              Кандидаты:{' '}
              <span
                className="crm-element crm-content"
                data-testid="candidate-count"
              >
                {result.data.count}
              </span>
            </h2>
            {result.data.items.length === 0 ? (
              <p className="crm-element crm-text">Кандидатов пока нет</p>
            ) : (
              <ul className="crm-element crm-list">
                {result.data.items.map((candidate) => (
                  <li className="crm-element crm-list-item" key={candidate.id}>
                    <strong className="crm-element crm-emphasis">
                      {candidate.fullName ?? 'Имя не указано'}
                    </strong>
                    <span className="crm-element crm-content">
                      {candidate.jobTitle ?? 'Должность не указана'}
                    </span>
                    <span className="crm-element crm-content">
                      {candidate.city ?? 'Город не указан'} · {candidate.source}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        {profile && (
          <section className="crm-element crm-section">
            <h2 className="crm-element crm-section-title">
              Личная заметка · кандидат №1
            </h2>
            <label className="crm-element crm-label">
              Личная заметка
              <textarea
                className="crm-element crm-textarea crm-control"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
            <button
              className="crm-element crm-action crm-control"
              onClick={() => void saveNote()}
            >
              Сохранить заметку
            </button>
            <p className="crm-element crm-text" data-testid="note-result">
              {noteResult}
            </p>
          </section>
        )}
        <section className="crm-element crm-section">
          <h2 className="crm-element crm-section-title">
            Ожидающие решения сценарии
          </h2>
          <p className="crm-element crm-text">
            Q05: уведомления · Q06–Q09: модерация и импорт · Q10: города · Q11:
            статистика.
          </p>
        </section>
      </main>
    </div>
  );
}
