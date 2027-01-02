import {useEffect, useState, useRef} from 'react';

export function useCamera(startActive = false) {
    const [isActive, setIsActive] = useState(startActive);
    const[error, setError] = useState(null);
    const videoRef = useRef(null);

    useEffect(() => {
        if (!isActive) return;

        let stream;
        let cancelled = false;
        const video = videoRef.current;

        async function startCamera() {
            try {
                setError(null);
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: { ideal: 'environment' },
                        width: { ideal: 640 },
                        height: { ideal: 480 }
                    },
                    audio: false
                });
                if(cancelled) {
                    stream.getTracks().forEach(track => track.stop());
                    return;
                } 

                videoRef.current.srcObject = stream;

            } catch (error) {
                if(!cancelled) {
                    setError(error.message);
                    setIsActive(false);
                }
            }
        }

        startCamera();

        return () => {
            cancelled = true;
            stream?.getTracks().forEach(track => track.stop());
            video.srcObject = null;
        }
    }, [isActive]);

    return{ videoRef, isActive, setIsActive, error };
}