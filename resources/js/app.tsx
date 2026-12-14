import './bootstrap';
import '../css/app.css';

import type { ComponentType } from 'react';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/shared/components/theme-provider';
import { FlashToaster } from '@/shared/components/flash-toaster';
import { NavigationProgress } from '@/shared/components/loading-screen';
import { TooltipProvider } from '@/shared/ui/tooltip';

const appName = 'SIPABU UNSAP';

function dismissBootLoader() {
    const loader = document.getElementById('sipabu-boot-loader');
    if (!loader) return;
    const bar = document.getElementById('sipabu-boot-bar');
    if (bar) {
        bar.style.animation = 'none';
        bar.style.transform = 'none';
        bar.style.width = '100%';
    }
    window.requestAnimationFrame(() => {
        loader.style.pointerEvents = 'none';
        loader.style.opacity = '0';
        window.setTimeout(() => loader.remove(), 120);
    });
}

createInertiaApp({
    title: (title) =>
        title ? `${title} — ${appName}` : `${appName} — Sistem Pelaporan Bukti Pembayaran`,
    resolve: (name) => {
        const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx', {
            eager: true,
        });
        const page = pages[`./pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Inertia page component not found: ./pages/${name}.tsx`);
        }
        return page;
    },
    setup({ el, App, props }) {
        if (!el) return;
        createRoot(el).render(
            <ThemeProvider defaultTheme="light" storageKey="sipabu-ui-theme">
                <TooltipProvider delayDuration={180}>
                    <NavigationProgress />
                    <App {...props} />
                    <FlashToaster />
                </TooltipProvider>
            </ThemeProvider>
        );
        dismissBootLoader();
    },
    progress: false,
});
