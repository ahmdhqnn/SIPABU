import { useCallback, useEffect, useRef, useState } from 'react';

export function useSlipViewer(reportId: number | undefined) {
    const [zoom, setZoom] = useState<number>(1);
    const [rotate, setRotate] = useState<number>(0);
    const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [fullscreenOpen, setFullscreenOpen] = useState<boolean>(false);

    const dragOriginRef = useRef<{ startX: number; startY: number } | null>(null);

    useEffect(() => {
        setZoom(1);
        setRotate(0);
        setPan({ x: 0, y: 0 });
    }, [reportId]);

    const adjustZoom = useCallback((delta: number) => {
        setZoom((prev) => Math.min(3.5, Math.max(0.5, Number((prev + delta).toFixed(2)))));
    }, []);

    const adjustRotate = useCallback((deltaDeg: number) => {
        setRotate((prev) => (prev + deltaDeg) % 360);
    }, []);

    const resetTransform = useCallback(() => {
        setZoom(1);
        setRotate(0);
        setPan({ x: 0, y: 0 });
    }, []);

    const handleWheel = useCallback(
        (e: React.WheelEvent) => {
            e.preventDefault();
            adjustZoom(e.deltaY < 0 ? 0.15 : -0.15);
        },
        [adjustZoom]
    );

    const handleMouseDown = useCallback(
        (e: React.MouseEvent) => {
            e.preventDefault();
            dragOriginRef.current = {
                startX: e.clientX - pan.x,
                startY: e.clientY - pan.y,
            };

            const onMouseMove = (moveEvt: MouseEvent) => {
                if (!dragOriginRef.current) return;
                setPan({
                    x: moveEvt.clientX - dragOriginRef.current.startX,
                    y: moveEvt.clientY - dragOriginRef.current.startY,
                });
            };

            const onMouseUp = () => {
                dragOriginRef.current = null;
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
            };

            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        },
        [pan.x, pan.y]
    );

    return {
        zoom,
        rotate,
        pan,
        fullscreenOpen,
        setFullscreenOpen,
        adjustZoom,
        adjustRotate,
        resetTransform,
        handleWheel,
        handleMouseDown,
    };
}
