import { useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { LoginPage } from '@/pages/login';
import { runtime } from '@/app/runtime';
import { useTheme } from '@/app/use-theme';
import { useServiceSession } from '@/app/use-service-session';
import type { Scenario } from '@/shared/mocks/services';
export function AuthWorkbench() {
  const [scenario, setScenario] = useState<Scenario>('success');
  const { toggleTheme } = useTheme();
  const { expire, profile, login, logout } = useServiceSession();
  const queries = useQueryClient();
  const cache = useSyncExternalStore(
    (callback) => queries.getQueryCache().subscribe(callback),
    () => queries.getQueryData<string>(['auth-workbench-private']) ?? 'пусто',
  );
  if (runtime.mode !== 'mock') {
    return (
      <p className="crm-element crm-text">
        Стенд доступен только в режиме mock.
      </p>
    );
  }
  return (
    <>
      <LoginPage />
      <aside
        className="crm-element crm-aside"
        style={{
          position: 'fixed',
          right: 12,
          top: 12,
          width: 240,
          padding: 12,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
        }}
      >
        <strong className="crm-element crm-emphasis">
          ДЕМО · стенд авторизации
        </strong>
        <label className="crm-element crm-label">
          Сценарий входа
          <select
            className="crm-element crm-select crm-control"
            value={scenario}
            onChange={(e) => {
              const next = e.target.value as Scenario;
              setScenario(next);
              runtime.mock!.setScenario('auth.login', next);
            }}
          >
            {['success', 'loading', 'error', 'offline'].map((s) => (
              <option className="crm-element crm-option" key={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button
          className="crm-element crm-action crm-control"
          onClick={() => runtime.mock!.release('auth.login')}
        >
          Завершить ожидание
        </button>
        <button
          className="crm-element crm-action crm-control"
          onClick={toggleTheme}
        >
          Сменить тему
        </button>
        <button className="crm-element crm-action crm-control" onClick={expire}>
          Завершить сессию
        </button>
        <output aria-label="Профиль сессии">
          {profile?.username ?? 'нет'}
        </output>
        <output aria-label="Проверочный кэш">{cache}</output>
        <button
          className="crm-element crm-action crm-control"
          onClick={() =>
            queries.setQueryData(['auth-workbench-private'], 'личные данные')
          }
        >
          Заполнить проверочный кэш
        </button>
        <button
          className="crm-element crm-action crm-control"
          onClick={() => void login('admin', 'demo')}
        >
          Сменить аккаунт на admin
        </button>
        <button
          className="crm-element crm-action crm-control"
          onClick={() => void logout()}
        >
          Сбросить сессию
        </button>
        <Link
          className="crm-element crm-link"
          to="/app/candidates?source=work&city=dnipro"
        >
          Защищённая страница
        </Link>
        <Link className="crm-element crm-link" to="/login">
          Обычный вход
        </Link>
      </aside>
    </>
  );
}
