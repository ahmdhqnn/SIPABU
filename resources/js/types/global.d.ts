/// <reference types="vite/client" />

import type axios from 'axios';
import type { SharedPageProps } from '@/shared/types/domain';

declare global {
    interface Window {
        axios: typeof axios;
    }
}

declare module '@inertiajs/core' {
    export interface PageProps extends SharedPageProps {}
}
