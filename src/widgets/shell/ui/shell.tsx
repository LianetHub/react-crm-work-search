import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CaretDoubleLeft,
  CaretDoubleRight,
  Folder,
  Gear,
  House,
  List,
  SignOut,
  Stack,
  Users,
  X,
} from '@phosphor-icons/react';
import { Sidebar, SidebarItem } from '@/shared/ui/sidebar';
import { Topbar } from '@/shared/ui/topbar';
import { ThemeSwitch } from '@/shared/ui/theme-switch';
import { Badge } from '@/shared/ui/badge';
import type { Profile } from '@/shared/api/contracts';
import { useSidebarCollapsed, useSidebarOverlayMode } from '@/app/use-sidebar';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { useTheme } from '@/app/use-theme';
import {
  candidateUrl,
  changeCandidateFilters,
  parseCandidateLocation,
} from '@/app/candidate-location';
import { useSupportContact } from '@/features/settings';
import { supportAddress } from '@/shared/api/settings';
import { useToasts } from '@/shared/ui/toasts';
import styles from './shell.module.scss';

const clientLinks = [
  { to: '/app/candidates', label: 'Кандидаты', icon: Users },
  { to: '/app/notifications', label: 'Уведомления', icon: Bell },
  { to: '/app/subscriptions', label: 'Мои подписки', icon: Stack },
];
const adminLinks = [
  { to: '/admin/resumes', label: 'Обработка резюме', icon: Folder },
  { to: '/admin/resumes/import', label: 'Добавить резюме', icon: Briefcase },
  { to: '/admin/settings', label: 'Настройки', icon: Gear },
  { to: '/admin/accounts', label: 'Аккаунты', icon: Users },
  { to: '/admin/statistics', label: 'Статистика', icon: House },
  { to: '/admin/activity', label: 'История действий', icon: Bell },
];

export interface ShellProps {
  profile: Profile;
  children: ReactNode;
  onLogout: () => void;
  newCount?: number | null;
  avatarLabel?: string;
  activePath?: string;
  sourceAvailability?: Partial<Record<'work' | 'robotaua', boolean>>;
}

export function Shell({
  profile,
  children,
  onLogout,
  newCount,
  avatarLabel,
  activePath,
  sourceAvailability,
}: ShellProps) {
  const { pathname: locationPath, search } = useLocation();
  const pathname = activePath ?? locationPath;
  const narrow = useNarrowViewport();
  const overlayMode = useSidebarOverlayMode();
  const { collapsed, toggleCollapsed } = useSidebarCollapsed();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const drawer = useRef<HTMLDivElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const railTrigger = useRef<HTMLButtonElement>(null);
  const admin = profile.role === 'admin';
  const support = useSupportContact(profile.id);
  const { notify } = useToasts();
  const contact =
    support.data?.kind === 'ok' ? support.data.data.contact : null;
  const supportUrl = contact ? supportAddress(contact.address) : undefined;
  const railCompact = !narrow && (overlayMode || collapsed);
  const menuOpen = open && overlayMode;
  const plainMobileHeader =
    pathname === '/admin/activity' ||
    pathname === '/admin/statistics' ||
    pathname.startsWith('/admin/accounts') ||
    pathname.startsWith('/admin/settings') ||
    pathname.startsWith('/admin/resumes') ||
    pathname.startsWith('/app/candidates') ||
    pathname === '/app/notifications' ||
    pathname === '/app/subscriptions';
  const idLabel = (admin && !narrow ? 'ADM ' : 'ID ') + profile.id;
  const close = () => setOpen(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1199px)');
    const reset = () => setOpen(false);
    media.addEventListener('change', reset);
    return () => media.removeEventListener('change', reset);
  }, []);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const element = drawer.current!;
    const opener = narrow ? mobileTrigger.current : railTrigger.current;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusables = () =>
      Array.from(
        element.querySelectorAll<HTMLElement>(
          'a[href],button:not(:disabled),[tabindex="0"]',
        ),
      );

    focusables()[0]?.focus();

    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }

      if (event.key !== 'Tab') {
        return;
      }

      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    element.addEventListener('keydown', keydown);

    return () => {
      document.body.style.overflow = priorOverflow;
      element.removeEventListener('keydown', keydown);
      opener?.focus();
    };
  }, [menuOpen, narrow]);

  function follow(event: MouseEvent<HTMLElement>) {
    if (
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !event.altKey &&
      event.button === 0
    ) {
      close();
    }
  }

  function handleRailToggle() {
    if (overlayMode) {
      setOpen(true);
      return;
    }

    toggleCollapsed();
  }

  const themeSwitch = (
    <ThemeSwitch isDark={theme === 'dark'} onToggle={toggleTheme} />
  );

  const help = (
    <a
      className={`crm-element crm-link ${styles.utility}`}
      href={supportUrl || undefined}
      title={contact?.name}
      role={!supportUrl ? 'button' : undefined}
      tabIndex={!supportUrl ? 0 : undefined}
      onKeyDown={(event) => {
        if (!supportUrl && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          notify({
            title:
              support.data?.kind === 'ok'
                ? 'Контакт поддержки ещё не настроен'
                : 'Контакт поддержки пока недоступен',
            tone: 'danger',
          });
        }
      }}
      aria-disabled={!supportUrl}
      onClick={(event) => {
        if (!supportUrl) {
          event.preventDefault();
          notify({
            title:
              support.data?.kind === 'ok'
                ? 'Контакт поддержки ещё не настроен'
                : 'Контакт поддержки пока недоступен',
            tone: 'danger',
          });
        }
      }}
      target="_blank"
      rel="noopener noreferrer"
    >
      Помощь
    </a>
  );

  function renderMenu(compact: boolean, closeOnly: boolean) {
    return (
      <Sidebar collapsed={compact} fill={narrow && closeOnly}>
        <div
          className={`crm-element crm-layout ${[styles.brand, compact ? styles.compactBrand : ''].join(' ') ?? ''}`}
        >
          <span className={`crm-element crm-content ${styles.mark}`}>//</span>
          {!compact && (
            <span className={`crm-element crm-content ${styles.brandName}`}>
              CRM / Резюме
            </span>
          )}
          <button
            type="button"
            ref={compact && !closeOnly ? railTrigger : undefined}
            className={`crm-element crm-action crm-control ${styles.toggle}`}
            aria-label={
              closeOnly
                ? 'Закрыть меню'
                : compact
                  ? 'Развернуть меню'
                  : 'Свернуть меню'
            }
            aria-expanded={compact && !closeOnly ? menuOpen : undefined}
            onClick={closeOnly ? close : handleRailToggle}
          >
            {closeOnly ? (
              <X className="crm-element crm-icon" size={20} />
            ) : compact ? (
              <CaretDoubleRight className="crm-element crm-icon" size={20} />
            ) : (
              <CaretDoubleLeft className="crm-element crm-icon" size={20} />
            )}
          </button>
        </div>
        <div
          className={`crm-element crm-layout ${[styles.sections, compact ? styles.compactSections : ''].join(' ') ?? ''}`}
        >
          {!compact && (
            <p className={`crm-element crm-text ${styles.caption}`}>
              {admin ? 'АДМИНИСТРИРОВАНИЕ' : 'КАБИНЕТ КЛИЕНТА'}
            </p>
          )}
          {(admin ? adminLinks : clientLinks).map(
            ({ to, label, icon: Icon }) => (
              <SidebarItem
                key={to}
                to={to}
                label={label}
                icon={<Icon size={24} />}
                onClick={follow}
                count={
                  narrow &&
                  closeOnly &&
                  to === '/app/notifications' &&
                  typeof newCount === 'number' &&
                  newCount > 0
                    ? newCount
                    : undefined
                }
                isActive={
                  to === '/admin/resumes'
                    ? pathname === to ||
                      /^\/admin\/resumes\/\d+$/.test(pathname)
                    : pathname === to || pathname.startsWith(to + '/')
                }
              />
            ),
          )}
          {!admin && !compact && (
            <div className={`crm-element crm-layout ${styles.sources}`}>
              <p className={`crm-element crm-text ${styles.caption}`}>
                ИСТОЧНИКИ
              </p>
              {(['work', 'robotaua'] as const).map((source) => (
                <Link
                  className="crm-element crm-link"
                  key={source}
                  data-source-unavailable={
                    sourceAvailability?.[source] === false || undefined
                  }
                  to={candidateUrl(
                    changeCandidateFilters(parseCandidateLocation(search), {
                      source,
                    }),
                  )}
                  onClick={follow}
                >
                  {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div
          className={`crm-element crm-layout ${[styles.footer, compact ? styles.compactFooter : ''].join(' ') ?? ''}`}
        >
          {closeOnly && narrow && (
            <div className={`crm-element crm-layout ${styles.mobileProfile}`}>
              <strong className="crm-element crm-emphasis">
                {profile.displayName}
              </strong>
              <small className="crm-element crm-metadata">{idLabel}</small>
              <div
                className={`crm-element crm-layout ${styles.mobileSettings}`}
              >
                {themeSwitch}
                {help}
              </div>
            </div>
          )}
          <div className={`crm-element crm-layout ${styles.logout}`}>
            <SidebarItem
              label="Выйти"
              icon={<SignOut className="crm-element crm-icon" size={24} />}
              onClick={() => {
                close();
                onLogout();
              }}
            />
          </div>
        </div>
      </Sidebar>
    );
  }

  return (
    <div className={`crm-element crm-layout ${styles.shell}`}>
      {!narrow && (
        <aside
          className={`crm-element crm-aside ${styles.rail} ${overlayMode ? styles.railDock : ''}`}
          data-shell-sidebar
        >
          {renderMenu(railCompact, false)}
        </aside>
      )}
      <div
        className={`crm-element crm-layout ${styles.main}`}
        inert={menuOpen ? true : undefined}
      >
        {narrow ? (
          <header
            className={`crm-element crm-header ${styles.mobileHeader} ${plainMobileHeader ? styles.candidateHeader : ''}`}
          >
            <strong className="crm-element crm-emphasis">CRM / Резюме</strong>
            <button
              className={`crm-element crm-action crm-control ${styles.menuTrigger}`}
              ref={mobileTrigger}
              type="button"
              aria-label="Меню"
              aria-expanded={open}
              aria-controls="cabinet-menu"
              onClick={() => setOpen(true)}
            >
              <List
                className="crm-element crm-icon"
                size={20}
                aria-hidden="true"
              />
            </button>
          </header>
        ) : (
          <Topbar
            title={admin ? 'Кабинет администратора' : 'Кабинет клиента'}
            userLabel={profile.displayName}
            userId={idLabel}
            avatarLabel={avatarLabel}
            themeSwitch={themeSwitch}
            actions={
              admin ? (
                <Link
                  className={`crm-element crm-link ${styles.utility}`}
                  to="/admin/activity"
                >
                  Журнал
                </Link>
              ) : pathname.startsWith('/app/candidates') ? (
                <Link
                  className={`crm-element crm-link ${styles.utility}`}
                  to="/app/subscriptions"
                >
                  Подписки
                </Link>
              ) : (
                help
              )
            }
            notification={
              !admin && (
                <Link
                  className={`crm-element crm-link ${styles.notification}`}
                  to="/app/notifications"
                  aria-label="Уведомления"
                  data-notification-count={newCount ?? undefined}
                >
                  <Bell className="crm-element crm-icon" size={24} />
                  <span className="crm-element crm-content">
                    {newCount === 0 || newCount === null ? null : newCount ===
                      undefined ? (
                      <span
                        className={`crm-element crm-content ${styles.countLoading}`}
                        aria-label="Загрузка счётчика"
                      />
                    ) : (
                      <Badge
                        variant="counter"
                        tone="accent"
                        label={String(newCount)}
                      />
                    )}
                  </span>
                </Link>
              )
            }
          />
        )}
        <main
          className={`crm-element crm-main ${[styles.content, admin ? styles.adminContent : ''].join(' ') ?? ''}`}
        >
          {children}
        </main>
      </div>
      {menuOpen && (
        <div
          className={`crm-element crm-layout ${styles.overlay}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              close();
            }
          }}
          data-testid="menu-overlay"
        >
          <div
            ref={drawer}
            id="cabinet-menu"
            className={`crm-element crm-layout ${styles.drawer}`}
            role="dialog"
            aria-modal="true"
            aria-label="Меню кабинета"
            data-shell-sidebar={narrow || undefined}
          >
            {renderMenu(false, true)}
          </div>
        </div>
      )}
    </div>
  );
}
