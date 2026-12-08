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
const UIKit = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/ui-kit').then((module) => ({ default: module.UIKit })),
    )
  : null;
export function Root() {
  const location = useLocation();
  if (location.pathname === '/__dev/ui-kit' && UIKit) {
    return <UIKit />;
  }
  return (
    <ServiceSessionProvider>
      <Application />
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
