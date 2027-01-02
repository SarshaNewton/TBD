import { useEffect, useLayoutEffect, useRef } from 'react';

// Keeps the viewfinder alive: the corners breathe and bounce like a spring when the
// object changes, and the object floats and leans towards a finger or mouse nearby.
// Writes straight to the elements, so React does not have to render every frame.
export const useViewfinderMotion = (objectIndex) => {
    const finderRef = useRef(null);
    const cornersRef = useRef(null);
    const objectRef = useRef(null);
    const scale = useRef(1);

    // A push outwards at every change; the spring brings the corners back
    useEffect(() => {
        if (objectIndex > 0) scale.current = 1.1;
    }, [objectIndex]);

    // A layout effect, so it stops before the elements are gone when leaving the page
    useLayoutEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const pointer = { x: 0, y: 0, near: 0 };
        const shift = { x: 0, y: 0 };
        let speed = 0;
        let frame;

        const onMove = (event) => {
            const box = finderRef.current.getBoundingClientRect();
            pointer.x = event.clientX - (box.left + box.width / 2);
            pointer.y = event.clientY - (box.top + box.height / 2);
            pointer.near = Math.max(0, 1 - Math.hypot(pointer.x, pointer.y) / (box.width * 1.2));
        };
        const onLeave = () => { pointer.near = 0; };

        const draw = (time) => {
            const seconds = time / 1000;
            const target = 1 - pointer.near * 0.05 + Math.sin(seconds * 1.6) * 0.012;
            speed = (speed + (target - scale.current) * 0.16) * 0.72;
            scale.current += speed;
            cornersRef.current.style.transform = `scale(${scale.current.toFixed(4)})`;

            shift.x += ((pointer.x / innerWidth) * pointer.near * 26 - shift.x) * 0.1;
            shift.y += ((pointer.y / innerHeight) * pointer.near * 26 - shift.y) * 0.1;
            const float = Math.sin(seconds * 1.3) * 3;
            objectRef.current.style.transform =
                `translate(${shift.x.toFixed(1)}px, ${(shift.y + float).toFixed(1)}px)`;

            frame = requestAnimationFrame(draw);
        };

        addEventListener('pointermove', onMove);
        addEventListener('pointerup', onLeave);
        addEventListener('pointercancel', onLeave);
        document.addEventListener('pointerleave', onLeave);
        frame = requestAnimationFrame(draw);

        return () => {
            cancelAnimationFrame(frame);
            removeEventListener('pointermove', onMove);
            removeEventListener('pointerup', onLeave);
            removeEventListener('pointercancel', onLeave);
            document.removeEventListener('pointerleave', onLeave);
        };
    }, []);

    return { finderRef, cornersRef, objectRef };
};
