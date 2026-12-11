import { Text } from '@/shared/ui/typography';
import {
    useEffect,
    useRef,
    useState,
    type MouseEvent,
    type ReactNode,
} from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    BellIcon,
    BriefcaseIcon,
    CaretDoubleLeftIcon,
    CaretDoubleRightIcon,
    FolderIcon,
    GearIcon,
    HouseIcon,
    ListIcon,
    SignOutIcon,
    StackIcon,
    UsersIcon,
    XIcon,
} from '@phosphor-icons/react';
import { Sidebar, SidebarItem } from '@/shared/ui/sidebar';
import { Topbar } from '@/shared/ui/topbar';
import { ThemeSwitch } from '@/shared/ui/theme-switch';
import { Badge } from '@/shared/ui/badge';
import { Logo } from '@/shared/ui/logo';
import type { Profile } from '@/shared/api/contracts';
import {
    useSidebarCollapsed,
    useSidebarOverlayMode,
} from '../model/use-sidebar';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { useTheme } from '@/app/hooks';
import {
    candidateUrl,
    changeCandidateFilters,
    parseCandidateLocation,
} from '@/app/candidate-location';
import { SUPPORT_TELEGRAM_URL } from '@/shared/api/settings';
import styles from './shell.module.scss';

const clientLinks = [
    { to: '/app/candidates', label: 'Кандидаты', icon: UsersIcon },
    { to: '/app/notifications', label: 'Уведомления', icon: BellIcon },
    { to: '/app/subscriptions', label: 'Мои подписки', icon: StackIcon },
];
const adminLinks = [
    { to: '/admin/resumes', label: 'Обработка резюме', icon: FolderIcon },
    {
        to: '/admin/resumes/import',
        label: 'Добавить резюме',
        icon: BriefcaseIcon,
    },
    { to: '/admin/regions', label: 'Регионы', icon: HouseIcon },
    { to: '/admin/autoload', label: 'Автовыгрузка', icon: StackIcon },
    { to: '/admin/accounts', label: 'Аккаунты', icon: UsersIcon },
    { to: '/admin/statistics', label: 'Статистика', icon: HouseIcon },
    { to: '/admin/activity', label: 'История действий', icon: BellIcon },
    { to: '/admin/settings', label: 'Настройки', icon: GearIcon },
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
            href={SUPPORT_TELEGRAM_URL}
            title="Поддержка в Telegram"
            target="_blank"
            rel="noopener noreferrer"
        >
            Помощь
        </a>
    );

    function renderMenu(compact: boolean, closeOnly: boolean) {
        function getMenuButtonLabel(): string {
            if (closeOnly) {
                return 'Закрыть меню';
            }
            if (compact) {
                return 'Развернуть меню';
            }

            return 'Свернуть меню';
        }

        function renderMenuIcon() {
            if (closeOnly) {
                return <XIcon className="crm-element crm-icon" size={20} />;
            }
            if (compact) {
                return (
                    <CaretDoubleRightIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                );
            }

            return (
                <CaretDoubleLeftIcon
                    className="crm-element crm-icon"
                    size={20}
                />
            );
        }

        return (
            <Sidebar collapsed={compact} fill={narrow && closeOnly}>
                <div
                    className={`crm-element crm-layout ${[styles.brand, compact ? styles.compactBrand : ''].join(' ') ?? ''}`}
                >
                    <Logo
                        variant="sidebar"
                        compact={compact}
                        className={styles.logo}
                    />
                    <button
                        type="button"
                        ref={compact && !closeOnly ? railTrigger : undefined}
                        className={`crm-element crm-action crm-control ${styles.toggle}`}
                        aria-label={getMenuButtonLabel()}
                        aria-expanded={
                            compact && !closeOnly ? menuOpen : undefined
                        }
                        onClick={closeOnly ? close : handleRailToggle}
                    >
                        {renderMenuIcon()}
                    </button>
                </div>
                <div
                    className={`crm-element crm-layout ${[styles.sections, compact ? styles.compactSections : ''].join(' ') ?? ''}`}
                >
                    {!compact && (
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.caption}`}
                        >
                            {admin ? 'АДМИНИСТРИРОВАНИЕ' : 'КАБИНЕТ КЛИЕНТА'}
                        </Text>
                    )}
                    {(admin
                        ? adminLinks.filter(
                              (link) =>
                                  link.to !== '/admin/accounts' ||
                                  profile.canManageAccounts,
                          )
                        : clientLinks
                    ).map(({ to, label, icon: Icon }) => (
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
                                    : pathname === to ||
                                      pathname.startsWith(to + '/')
                            }
                        />
                    ))}
                    {!admin && !compact && (
                        <div
                            className={`crm-element crm-layout ${styles.sources}`}
                        >
                            <Text
                                as="p"
                                className={`crm-element crm-text ${styles.caption}`}
                            >
                                ИСТОЧНИКИ
                            </Text>
                            {(['work', 'robotaua'] as const).map((source) => (
                                <Link
                                    className="crm-element crm-link"
                                    key={source}
                                    data-source-unavailable={
                                        sourceAvailability?.[source] ===
                                            false || undefined
                                    }
                                    to={candidateUrl(
                                        changeCandidateFilters(
                                            parseCandidateLocation(search),
                                            {
                                                source,
                                            },
                                        ),
                                    )}
                                    onClick={follow}
                                >
                                    {source === 'work'
                                        ? 'Work.ua'
                                        : 'Robota.ua'}
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
                <div
                    className={`crm-element crm-layout ${[styles.footer, compact ? styles.compactFooter : ''].join(' ') ?? ''}`}
                >
                    {closeOnly && narrow && (
                        <div
                            className={`crm-element crm-layout ${styles.mobileProfile}`}
                        >
                            <Text
                                as="strong"
                                className="crm-element crm-emphasis"
                            >
                                {profile.displayName}
                            </Text>
                            <Text
                                as="small"
                                className="crm-element crm-metadata"
                            >
                                {idLabel}
                            </Text>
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
                            icon={
                                <SignOutIcon
                                    className="crm-element crm-icon"
                                    size={24}
                                />
                            }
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

    function renderUnreadBadge() {
        if (newCount === 0 || newCount === null) {
            return null;
        }
        if (newCount === undefined) {
            return (
                <span
                    className={`crm-element crm-content ${styles.countLoading}`}
                    aria-label="Загрузка счётчика"
                />
            );
        }

        return (
            <Badge variant="counter" tone="accent" label={String(newCount)} />
        );
    }

    function renderHeaderActions() {
        if (admin) {
            return (
                <Link
                    className={`crm-element crm-link ${styles.utility}`}
                    to="/admin/activity"
                >
                    Журнал
                </Link>
            );
        }
        if (pathname.startsWith('/app/candidates')) {
            return (
                <Link
                    className={`crm-element crm-link ${styles.utility}`}
                    to="/app/subscriptions"
                >
                    Подписки
                </Link>
            );
        }

        return help;
    }

    return (
        <div
            className={`crm-element crm-layout ${styles.shell} ${railCompact ? styles.compactShell : ''}`}
        >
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
                        <Logo variant="wordmark" />
                        <button
                            className={`crm-element crm-action crm-control ${styles.menuTrigger}`}
                            ref={mobileTrigger}
                            type="button"
                            aria-label="Меню"
                            aria-expanded={open}
                            aria-controls="cabinet-menu"
                            onClick={() => setOpen(true)}
                        >
                            <ListIcon
                                className="crm-element crm-icon"
                                size={20}
                                aria-hidden="true"
                            />
                        </button>
                    </header>
                ) : (
                    <Topbar
                        title={
                            admin ? 'Кабинет администратора' : 'Кабинет клиента'
                        }
                        userLabel={profile.displayName}
                        userId={idLabel}
                        avatarLabel={avatarLabel}
                        themeSwitch={themeSwitch}
                        actions={renderHeaderActions()}
                        notification={
                            !admin && (
                                <Link
                                    className={`crm-element crm-link ${styles.notification}`}
                                    to="/app/notifications"
                                    aria-label="Уведомления"
                                    data-notification-count={
                                        newCount ?? undefined
                                    }
                                >
                                    <BellIcon
                                        className="crm-element crm-icon"
                                        size={24}
                                    />
                                    <span className="crm-element crm-content">
                                        {renderUnreadBadge()}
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
