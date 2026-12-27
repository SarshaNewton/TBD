import {useEffect, useState} from 'react';
import { createHandTracker } from '../services/handTrackingService';

export function useHandTracking(videoRef, isActive) {
    const [handLandmarks, setHandLandmarks] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        if (!isActive) return;

        let frameID;
        let handTracker;
        let cancelled = false;
        let lastVideoTime = -1;

        function detectHand() {
            if (cancelled) return;

            const video = videoRef.current;

            if (video && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
                lastVideoTime = video.currentTime;

                const result = handTracker.detectForVideo(video, performance.now());
                setHandLandmarks(result.landmarks[0] ?? null);
            }

            frameID = requestAnimationFrame(detectHand);
        }

        async function initializeHandTracker() {
            try {
                setIsLoading(true);
                setError(null);

                handTracker = await createHandTracker();

                if (cancelled) {
                    handTracker.close();
                    return;
                }

                setIsLoading(false);
                detectHand();

            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                    setIsLoading(false);
                }
            }
        }

        initializeHandTracker();

        return () => {
            cancelled = true;
            cancelAnimationFrame(frameID);
            handTracker?.close();
            setHandLandmarks(null);
            setIsLoading(false);
        }
    }, [isActive, videoRef]);

    return { handLandmarks, isLoading, error };
}