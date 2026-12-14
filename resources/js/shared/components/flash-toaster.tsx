import { useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { Toaster, toast } from 'sonner';
import { useTheme } from '@/shared/components/theme-provider';
import type { SharedPageProps } from '@/shared/types/domain';

export function FlashToaster() {
    const { resolvedTheme } = useTheme();
    const lastSeenRef = useRef<string>('');

    useEffect(() => {
        const handlePageFlash = (flash?: SharedPageProps['flash']) => {
            if (!flash) return;
            const signature = JSON.stringify(flash);
            if (signature === lastSeenRef.current) return;
            lastSeenRef.current = signature;

            if (flash.success) toast.success(flash.success);
            if (flash.warning) toast.warning(flash.warning);
            if (flash.error) toast.error(flash.error);
        };

        const removeListener = router.on('success', (event) => {
            const props = event.detail.page.props as SharedPageProps;
            handlePageFlash(props.flash);
        });

        return () => {
            removeListener();
        };
    }, []);

    return <Toaster position="top-right" offset={{ top: 68, right: 16 }} mobileOffset={{ top: 68, left: 16, right: 16 }} closeButton theme={resolvedTheme} />;
}
