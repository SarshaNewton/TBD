import { useState, useEffect } from 'react';
import { createObjectDetector, normalizeDetections } from '../services/objectDetectionService';

export function useObjectDetection(videoRef, isActive) {
    const [objects, setObjects] = useState([]);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!isActive) return;

        let detector;
        let frameID;
        let cancelled = false;
        let lastVideoTime = -1;

        function detectObjects() {
            if (cancelled) return;

            const video = videoRef.current;
            if (video && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
                lastVideoTime = video.currentTime;

                const result = detector.detectForVideo(video, performance.now());
                setObjects(normalizeDetections(result.detections, video));
            }

            frameID = requestAnimationFrame(detectObjects);
        }

        async function initializeDetector() {
            try {
                setIsLoading(true);
                setError(null);

                detector = await createObjectDetector();

                if (cancelled) {
                    detector.close();
                    return;
                }

                setIsLoading(false);

                console.log('Object detector initialized');
                detectObjects();
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                    setIsLoading(false);
                }
            }
        }

        initializeDetector();

        return () => {
            cancelled = true;
            cancelAnimationFrame(frameID);
            detector?.close();
            setObjects([]);
            setIsLoading(false);
        };
    }, [isActive]);

    return { objects, error, isLoading};
}