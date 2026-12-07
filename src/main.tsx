import { SessionSkeleton } from '@/shared/ui/skeleton';
import { ToastProvider } from '@/shared/ui/toasts';
import { lazy, Suspense, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  RouterProvider,
  useLocation,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/theme';
import { ServiceSessionProvider } from '@/app/service-session';
import { NavigationGuardProvider } from '@/app/navigation-guard';
import { Application } from '@/app/application';
import '@/shared/styles/global.scss';
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
const Workbench = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/workbench').then((m) => ({ default: m.Workbench })),
    )
  : null;
const UIKit = import.meta.env.DEV
  ? lazy(() => import('./dev/ui-kit').then((m) => ({ default: m.UIKit })))
  : null;
const DemoSession = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/session').then((m) => ({ default: m.DemoSession })),
    )
  : null;
const ShellFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/shell-fixture').then((m) => ({ default: m.ShellFixture })),
    )
  : null;
const AuthWorkbench = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/auth-workbench').then((m) => ({
        default: m.AuthWorkbench,
      })),
    )
  : null;
const LoginFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/login-fixture').then((m) => ({ default: m.LoginFixture })),
    )
  : null;
const CandidatesFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/candidates-fixture').then((m) => ({
        default: m.CandidatesFixture,
      })),
    )
  : null;
const CandidatesWorkbench = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/candidates-workbench').then((m) => ({
        default: m.CandidatesWorkbench,
      })),
    )
  : null;
const CandidateCardWorkbench = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/candidate-card-workbench').then((m) => ({
        default: m.CandidateCardWorkbench,
      })),
    )
  : null;
const CandidateCardFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/candidate-card-fixture').then((m) => ({
        default: m.CandidateCardFixture,
      })),
    )
  : null;
const CarouselFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/carousel-fixture').then((m) => ({
        default: m.CarouselFixture,
      })),
    )
  : null;
const NotificationsFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/notifications-fixture').then((m) => ({
        default: m.NotificationsFixture,
      })),
    )
  : null;
const SubscriptionsFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/subscriptions-fixture').then((m) => ({
        default: m.SubscriptionsFixture,
      })),
    )
  : null;
const QueueFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/queue-fixture').then((m) => ({ default: m.QueueFixture })),
    )
  : null;
const ModerationFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/moderation-fixture').then((m) => ({
        default: m.ModerationFixture,
      })),
    )
  : null;
const ImportFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/import-fixture').then((m) => ({
        default: m.ImportFixture,
      })),
    )
  : null;
const AutoloadFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/autoload-fixture').then((m) => ({
        default: m.AutoloadFixture,
      })),
    )
  : null;
const AccountsFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/accounts-fixture').then((m) => ({
        default: m.AccountsFixture,
      })),
    )
  : null;
const StatisticsFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/statistics-fixture').then((m) => ({
        default: m.StatisticsFixture,
      })),
    )
  : null;
const ActivityFixture = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/activity-fixture').then((m) => ({
        default: m.ActivityFixture,
      })),
    )
  : null;
export function Root() {
  const { pathname } = useLocation();
  if (pathname === '/__dev/activity-fixture' && ActivityFixture) {
    return <ActivityFixture />;
  }
  if (pathname === '/__dev/statistics-fixture' && StatisticsFixture) {
    return <StatisticsFixture />;
  }
  if (pathname === '/__dev/accounts-fixture' && AccountsFixture) {
    return <AccountsFixture />;
  }
  if (pathname === '/__dev/autoload-fixture' && AutoloadFixture) {
    return <AutoloadFixture />;
  }
  if (pathname === '/__dev/import-fixture' && ImportFixture) {
    return <ImportFixture />;
  }
  if (pathname === '/__dev/moderation-fixture' && ModerationFixture) {
    return <ModerationFixture />;
  }
  if (pathname === '/__dev/queue-fixture' && QueueFixture) {
    return <QueueFixture />;
  }
  if (pathname === '/__dev/subscriptions-fixture' && SubscriptionsFixture) {
    return <SubscriptionsFixture />;
  }
  if (pathname === '/__dev/notifications-fixture' && NotificationsFixture) {
    return <NotificationsFixture />;
  }
  if (pathname === '/__dev/carousel-fixture' && CarouselFixture) {
    return <CarouselFixture />;
  }
  if (pathname === '/__dev/candidate-card' && CandidateCardWorkbench) {
    return <CandidateCardWorkbench />;
  }
  if (pathname === '/__dev/candidate-card-fixture' && CandidateCardFixture) {
    return <CandidateCardFixture />;
  }
  if (pathname === '/__dev/scenarios' && Workbench) {
    return <Workbench />;
  }
  if (pathname === '/__dev/ui-kit' && UIKit) {
    return <UIKit />;
  }
  if (pathname === '/__dev/shell' && ShellFixture) {
    return <ShellFixture />;
  }
  if (pathname === '/__dev/login' && LoginFixture) {
    return <LoginFixture />;
  }
  if (pathname === '/__dev/candidates-fixture' && CandidatesFixture) {
    return <CandidatesFixture />;
  }
  if (pathname === '/__dev/candidates' && CandidatesWorkbench) {
    return <CandidatesWorkbench />;
  }
  return (
    <ServiceSessionProvider>
      {pathname === '/__dev/session' && DemoSession ? (
        <DemoSession />
      ) : pathname === '/__dev/auth' && AuthWorkbench ? (
        <AuthWorkbench />
      ) : (
        <Application />
      )}
    </ServiceSessionProvider>
  );
}
const router = createBrowserRouter([
  {
    path: '*',
    element: (
      <NavigationGuardProvider>
        <Root />
      </NavigationGuardProvider>
    ),
  },
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <Suspense fallback={<SessionSkeleton />}>
            <RouterProvider router={router} />
          </Suspense>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
