import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

if (existsSync('.env')) {
    process.loadEnvFile('.env');
}

export default defineConfig({
    testDir: './tests/browser',
    fullyParallel: false,
    workers: 1,
    use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:5173',
        viewport: { width: 1586, height: 992 },
        deviceScaleFactor: 1,
        locale: 'ru-RU',
        timezoneId: 'UTC',
        // Live credentials and personal data must not enter Playwright traces.
        trace: 'off',
        video: 'off',
        screenshot: 'off',
        launchOptions: {
            args: ['--disable-lcd-text', '--font-render-hinting=none'],
        },
    },
    webServer: {
        command: `${process.platform === 'win32' ? 'npm.cmd' : 'npm'} run dev -- --host localhost --port 5173 --strictPort --bypass-lock`,
        url: 'http://localhost:5173',
        reuseExistingServer: false,
    },
    reporter: [['list'], ['html', { open: 'never' }]],
});
