import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['tests/**/*.test.ts'],
        restoreMocks: true,
        // Node 26 + default forks/threads leave suite context undefined on this host.
        pool: 'vmForks',
    },
    // Local documentation lives beside the app after the move; it is not an entry point.
    optimizeDeps: { entries: ['index.html'] },
    server: {
        watch: {
            ignored: [
                '**/docs/**',
                '**/stages/**',
                '**/.superpowers/**',
                '**/.cache/**',
            ],
        },
    },
    plugins: [react()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
});
