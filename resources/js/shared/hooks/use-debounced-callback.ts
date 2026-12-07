import { useCallback, useEffect, useRef } from 'react';

export function useDebouncedCallback<Args extends unknown[]>(
    callback: (...args: Args) => void,
    delayMs = 280
): (...args: Args) => void {
    const callbackRef = useRef(callback);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        callbackRef.current = callback;
    }, [callback]);

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    return useCallback(
        (...args: Args) => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
            timerRef.current = window.setTimeout(() => {
                callbackRef.current(...args);
            }, delayMs);
        },
        [delayMs]
    );
}
