import { ToastProvider } from '@/shared/ui/toasts';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/theme';
import { ServiceSessionProvider } from '@/app/service-session';
import { NavigationGuardProvider } from '@/app/navigation-guard';
import { Application } from '@/app/application';
import '@/shared/styles/global.scss';

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
});

const router = createBrowserRouter([
    {
        path: '*',
        element: (
            <NavigationGuardProvider>
                <ServiceSessionProvider>
                    <Application />
                </ServiceSessionProvider>
            </NavigationGuardProvider>
        ),
    },
]);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <ToastProvider>
                    <RouterProvider router={router} />
                </ToastProvider>
            </ThemeProvider>
        </QueryClientProvider>
    </StrictMode>,
);
