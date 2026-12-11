import { Text, Title } from '@/shared/ui/typography';
import { SessionSkeleton } from '@/shared/ui/skeleton';
import { ActivityPage } from '@/pages/activity';
import { StatisticsPage } from '@/pages/statistics';
import {
    AccountsPage,
    AccountCreatePage,
    AccountDetailPage,
} from '@/pages/accounts';
import { AutoloadPage } from '@/pages/autoload';
import { SettingsPage } from '@/pages/settings';
import { ImportPage } from '@/pages/import';
import { ModerationPage } from '@/pages/moderation';
import { QueuePage } from '@/pages/queue';
import { SubscriptionsPage } from '@/pages/subscriptions';
import {
    useSubscriptions,
    useSubscriptionClock,
} from '@/features/subscriptions';
import { sourceAccess, deniedSource } from '@/entities/subscription';
import { SubscriptionAccessView } from '@/widgets/subscription-access';
import { parseCandidateLocation } from './candidate-location';
import { useNotificationFeed } from '@/features/notifications';
import { NotificationsPage } from '@/pages/notifications';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LoginPage } from '@/pages/login';
import { CandidatePage } from '@/pages/candidate';
import { CarouselPage } from '@/pages/carousel';
import { CandidatesPage } from '@/pages/candidates';
import { useNavigationGuard } from './hooks/use-navigation-guard';
import { Shell } from '@/widgets/shell';
import { RouteError } from './route-error';
import { ErrorBoundary } from './error-boundary';
import { homeFor, resolveRoute, safeReturnTo, type PageId } from './route-map';
import { useServiceSession } from './hooks/use-service-session';
import type { ReactNode } from 'react';
import type { Profile } from '@/shared/api/contracts';

const titles: Record<PageId, string> = {
    settings: 'Настройки',
    candidates: 'Кандидаты',
    candidate: 'Карточка кандидата',
    notifications: 'Уведомления',
    subscriptions: 'Мои подписки',
    queue: 'Очередь резюме',
    moderation: 'Модерация резюме',
    import: 'Добавить резюме',
    autoload: 'Автовыгрузка',
    regions: 'Регионы',
    accounts: 'Аккаунты',
    'account-detail': 'Аккаунт',
    'account-new': 'Новый аккаунт',
    statistics: 'Статистика',
    activity: 'Журнал',
};

function Crash(): never {
    throw new Error('Controlled development render failure');
}

function renderPage(
    match: Extract<ReturnType<typeof resolveRoute>, { kind: 'page' }>,
    profile: Profile,
    denied: ReturnType<typeof deniedSource>,
    navigate: ReturnType<typeof useNavigate>,
    search: string,
): ReactNode {
    if (
        ['accounts', 'account-detail', 'account-new'].includes(match.page) &&
        !profile.canManageAccounts
    ) {
        return <RouteError code={403} home={homeFor(profile.role)} />;
    }
    switch (match.page) {
        case 'candidates':
            if (denied) {
                return (
                    <SubscriptionAccessView
                        source={denied}
                        onSubscriptions={() => navigate('/app/subscriptions')}
                    />
                );
            }
            return new URLSearchParams(search).get('view') === 'carousel' ? (
                <CarouselPage />
            ) : (
                <CandidatesPage />
            );
        case 'candidate':
            return <CandidatePage key={match.id} id={match.id!} />;
        case 'notifications':
            return <NotificationsPage />;
        case 'subscriptions':
            return <SubscriptionsPage />;
        case 'queue':
            return <QueuePage />;
        case 'activity':
            return <ActivityPage />;
        case 'statistics':
            return <StatisticsPage />;
        case 'accounts':
            return <AccountsPage />;
        case 'account-detail':
            return <AccountDetailPage key={match.id} id={match.id!} />;
        case 'account-new':
            return profile.canManageAccounts ? (
                <AccountCreatePage key={profile.id} />
            ) : (
                <Navigate to="/admin/accounts" replace />
            );
        case 'autoload':
            return <AutoloadPage key="autoload" />;
        case 'regions':
            return <AutoloadPage key="regions" regions />;
        case 'settings':
            return <SettingsPage />;
        case 'import':
            return <ImportPage />;
        case 'moderation':
            return <ModerationPage key={match.id} id={match.id!} />;
        default:
            return (
                <>
                    <Title as="h1" className="crm-element crm-title">
                        {titles[match.page]}
                    </Title>
                    <Text as="p" className="crm-element crm-text">
                        Раздел подключается на следующем этапе разработки.
                    </Text>
                </>
            );
    }
}

export function Application() {
    const { profile, pending, reason, logout } = useServiceSession();
    const guard = useNavigationGuard();
    const location = useLocation();
    const navigate = useNavigate();
    const counts = useNotificationFeed(1, true);
    const subscriptions = useSubscriptions();
    const subscriptionNow = useSubscriptionClock();
    const sourceSubscriptions =
        subscriptions.data?.kind === 'ok' ? subscriptions.data.data : undefined;
    let availability: Record<string, boolean> | undefined;
    if (sourceSubscriptions) {
        availability = {};
        for (const src of ['work', 'robotaua'] as const) {
            const subscription = sourceSubscriptions.find(
                (entry) => entry.source === src,
            );
            const access = sourceAccess(subscription, subscriptionNow);
            availability[src] = access !== 'none';
        }
    }
    const denied = deniedSource(
        sourceSubscriptions,
        parseCandidateLocation(location.search).source,
        subscriptionNow,
    );

    const match = resolveRoute(location.pathname, profile?.role);
    const isLogin = location.pathname === '/login';
    const isDevCrash =
        import.meta.env.DEV && location.pathname === '/__dev/crash';
    if (
        !isLogin &&
        !isDevCrash &&
        match.kind === 'error' &&
        match.code === 404
    ) {
        return (
            <RouteError
                code={404}
                home={profile ? homeFor(profile.role) : '/'}
            />
        );
    }

    if (pending) {
        return <SessionSkeleton />;
    }

    if (!profile) {
        if (location.pathname !== '/login') {
            const expired = reason === 'expired' ? 'reason=expired&' : '';
            const next = encodeURIComponent(
                location.pathname + location.search + location.hash,
            );

            return <Navigate to={`/login?${expired}next=${next}`} replace />;
        }

        return <LoginPage />;
    }

    const home = homeFor(profile.role);
    if (location.pathname === '/login') {
        return (
            <Navigate
                to={safeReturnTo(
                    profile.role,
                    new URLSearchParams(location.search).get('next'),
                )}
                replace
            />
        );
    }

    function getUnreadCount() {
        if (counts.isPending) {
            return undefined;
        }
        if (counts.data?.kind === 'ok') {
            return counts.data.data.count;
        }

        return null;
    }

    const count = getUnreadCount();

    function renderRoute(currentProfile: Profile) {
        if (isDevCrash) {
            return <Crash />;
        }
        if (match.kind === 'redirect') {
            return (
                <Navigate
                    to={match.to + location.search + location.hash}
                    replace
                />
            );
        }
        if (match.kind === 'error') {
            return <RouteError code={match.code} home={home} />;
        }

        return (
            <Shell
                sourceAvailability={availability}
                profile={currentProfile}
                newCount={count}
                onLogout={() =>
                    guard.request(() => {
                        void logout().then(() =>
                            navigate('/login', { replace: true }),
                        );
                    })
                }
            >
                {renderPage(
                    match,
                    currentProfile,
                    denied,
                    navigate,
                    location.search,
                )}
            </Shell>
        );
    }

    return (
        <ErrorBoundary key={location.pathname} home={home}>
            {renderRoute(profile)}
        </ErrorBoundary>
    );
}
