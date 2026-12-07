import type { FC, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '@/app/use-theme';
import { Button } from '@/shared/ui/button';
import {
  SupportSettingsPanel,
  TelegramSettingsPanel,
} from '@/features/settings';
import styles from './settings.module.scss';

const SETTINGS_TABS = [
  ['support', 'Поддержка'],
  ['telegram', 'Telegram'],
  ['autoload', 'Автовыгрузка'],
  ['appearance', 'Оформление'],
] as const;

const THEME_OPTIONS = [
  ['light', 'Светлая'],
  ['dark', 'Тёмная'],
] as const;

export const SettingsPage: FC<{ children?: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const tab = pathname.split('/').at(-1);

  return (
    <section className={`crm-element ${styles.page}`}>
      <header className={`crm-element ${styles.heading}`}>
        <h1 className={`crm-element ${styles.title}`}>Настройки</h1>
        <p className={`crm-element ${styles.text}`}>
          Управление приложением и уведомлениями
        </p>
      </header>

      <nav
        className={`crm-element ${styles.tabs}`}
        aria-label="Разделы настроек"
      >
        {SETTINGS_TABS.map(([key, label]) => (
          <Button
            key={key}
            variant={tab === key ? 'primary' : 'secondary'}
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => navigate(`/admin/settings/${key}`)}
          >
            {label}
          </Button>
        ))}
      </nav>

      {tab === 'support' && <SupportSettingsPanel />}
      {tab === 'telegram' && <TelegramSettingsPanel />}
      {tab === 'autoload' && children}

      {tab === 'appearance' && (
        <section className={`crm-element ${styles.panel}`}>
          <h2 className={`crm-element ${styles.subtitle}`}>Цветовая схема</h2>

          <div
            className={`crm-element ${styles.tabs}`}
            role="group"
            aria-label="Цветовая схема"
          >
            {THEME_OPTIONS.map(([value, label]) => (
              <Button
                key={value}
                variant={theme === value ? 'primary' : 'secondary'}
                aria-pressed={theme === value}
                onClick={() => {
                  if (theme !== value) {
                    toggleTheme();
                  }
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        </section>
      )}
    </section>
  );
};
