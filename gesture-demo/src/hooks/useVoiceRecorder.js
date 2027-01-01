import { useCallback, useEffect, useRef, useState } from 'react';

// Records the learner's voice for a few seconds. The recording only stays in the
// memory of the page: it is not stored and not sent anywhere.
export const maxSeconds = 4;

export function useVoiceRecorder(onRecorded) {
    const [recording, setRecording] = useState(false);
    const [failed, setFailed] = useState(false);
    const session = useRef(null);
    const handler = useRef(onRecorded);

    useEffect(() => { handler.current = onRecorded; });

    const finish = useCallback((keep) => {
        const now = session.current;
        if (!now) return;
        session.current = null;
        now.keep = keep;
        clearTimeout(now.timer);
        if (now.recorder?.state === 'recording') now.recorder.stop();
        now.stream?.getTracks().forEach((track) => track.stop());
        setRecording(false);
    }, []);

    const start = async () => {
        if (session.current) return;
        const now = {};
        session.current = now;
        setFailed(false);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (session.current !== now) { // cancelled while the phone asked for permission
                stream.getTracks().forEach((track) => track.stop());
                return;
            }
            now.stream = stream;
            const chunks = [];
            const recorder = new MediaRecorder(stream);
            now.recorder = recorder;
            recorder.ondataavailable = ({ data }) => chunks.push(data);
            recorder.onstop = () => {
                if (now.keep) {
                    handler.current(new Blob(chunks, { type: recorder.mimeType }), (performance.now() - now.started) / 1000);
                }
            };
            recorder.start();
            now.started = performance.now();
            now.timer = setTimeout(() => finish(true), maxSeconds * 1000);
            setRecording(true);
        } catch {
            if (session.current !== now) return;
            finish(false);
            setFailed(true); // no microphone, or no permission
        }
    };

    const cancel = useCallback(() => {
        finish(false);
        setFailed(false);
    }, [finish]);

    useEffect(() => () => finish(false), [finish]);

    return { recording, failed, start, stop: () => finish(true), cancel };
}
