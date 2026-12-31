import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { useCamera } from '../hooks/useCamera';
import { useGestures } from '../hooks/useGestures';
import { useHandTracking } from '../hooks/useHandTracking';
import { useObjectDetection } from '../hooks/useObjectDetection';
import { useTranslation } from '../hooks/useTranslation';

import CameraFeed from '../components/CameraFeed';
import ObjectOverlay from '../components/ObjectOverlay';
import PointingOverlay from '../components/PointingOverlay';
import QuestionSheet from '../components/QuestionSheet';
import ScreenNav from '../components/ScreenNav';

import { canSpeak, speak, stopSpeaking } from '../state/speech';
import { useStudy } from '../state/study';
import translations from '../data/translations.json';

import targetIcon from '../assets/icons/target.svg';
import focusGuide from '../assets/icons/focus-guide.svg';
import rippleOuter from '../assets/icons/ripple-outer.svg';
import rippleInner from '../assets/icons/ripple-inner.svg';
import tapPointIcon from '../assets/icons/tap-point.svg';
import '../styles/CameraPage.css';

// Return the smallest object under a tapped point.
function tappedObject(point, objects) {
    return objects
        .filter(({ x, y, width, height }) =>
            point.x >= x && point.x <= x + width &&
            point.y >= y && point.y <= y + height
        )
        .sort((a, b) => a.width * a.height - b.width * b.height)[0];
}

export default function CameraPage() {
    const navigate = useNavigate();
    const { firstInput, outputMode } = useStudy();
    const audio = outputMode === 'audio';

    const { videoRef, isActive, setIsActive, error: cameraError } = useCamera(true);
    const { objects, error: detectionError, isLoading: detectionLoading } = useObjectDetection(videoRef, isActive);
    const { handLandmarks, isLoading: handLoading, error: handError } = useHandTracking(videoRef, isActive);
    const { pointingRay, targetObject, selectedObject } = useGestures(handLandmarks, objects, videoRef);

    const [playing, setPlaying] = useState(false);
    const [aspectRatio, setAspectRatio] = useState(3 / 4);
    const [confirmedObject, setConfirmedObject] = useState(null); // pinched, its word map is about to open
    const [tapPoint, setTapPoint] = useState(null);
    const [sheet, setSheet] = useState(null); // the object the question sheet is about

    // The first pinched object counts, also when the fingers let go
    if (selectedObject && !confirmedObject) setConfirmedObject(selectedObject);

    // Show the selection for a moment before its word map opens
    const confirmedName = confirmedObject?.name;
    useEffect(() => {
        if (!confirmedName) return;

        const timer = setTimeout(() => {
            navigate('/wordmap', { state: { name: confirmedName } });
        }, 800);
        return () => clearTimeout(timer);
    }, [confirmedName, navigate]);

    // Open the sheet for the object being pointed at. Detection flickers, so it
    // stays open for a moment after the object is lost. A tapped object stays open.
    const targetName = targetObject?.name;
    useEffect(() => {
        const timer = setTimeout(() => {
            setSheet((current) => {
                if (targetName) return { name: targetName, by: 'gesture' };
                return current?.by === 'gesture' ? null : current;
            });
        }, targetName ? 0 : 1500);
        return () => clearTimeout(timer);
    }, [targetName]);

    // The word lists are checked by hand, so the translation model is only the
    // backup for objects that are not in them.
    const focusedName = confirmedName ?? sheet?.name;
    const knownTranslation = translations[focusedName];
    const { translation: modelTranslation } = useTranslation(knownTranslation ? undefined : focusedName);
    const translation = knownTranslation ?? modelTranslation;

    // In audio mode you hear the word of the object you point at or tap
    useEffect(() => {
        if (audio && canSpeak(translation)) speak(translation);
    }, [audio, translation]);
    useEffect(() => stopSpeaking, []);

    const handleTap = (event) => {
        if (confirmedObject) return;
        const frame = event.currentTarget.getBoundingClientRect();
        const point = {
            x: (event.clientX - frame.left) / frame.width,
            y: (event.clientY - frame.top) / frame.height,
        };
        const object = tappedObject(point, objects);

        setTapPoint(point);
        setSheet(object ? { name: object.name, by: 'touch' } : null);
    };

    const askWhat = () => (audio
        ? navigate('/answer', { state: sheet })
        : navigate('/wordmap', { state: { name: sheet.name } }));

    const error = cameraError ?? detectionError ?? handError;
    const status = error ? `Could not start: ${error}`
        : !playing ? 'Opening camera…'
            : handLoading ? 'Loading hand tracker…'
                : detectionLoading ? 'Loading object detector…'
                    : null;
    const ready = isActive && !status;
    const looking = ready && objects.length === 0 && !sheet && !confirmedObject;

    const hint = status ?? (looking ? 'Looking for objects'
        : firstInput === 'touch' ? 'Tap an object to ask about it'
            : 'Point at an object to ask about it');

    return (
        <main className="fullscreen camera">
            {/* The frame has the shape of the video and covers the screen, so
                positions in % of the video stay correct */}
            <div className="camera__frame" style={{ '--ratio': aspectRatio }} onClick={handleTap}>
                <CameraFeed
                    videoRef={videoRef}
                    onPlaying={() => setPlaying(true)}
                    onEmptied={() => setPlaying(false)}
                    onResize={(event) => {
                        const { videoWidth, videoHeight } = event.currentTarget;
                        if (videoWidth && videoHeight) setAspectRatio(videoWidth / videoHeight);
                    }}
                />

                <ObjectOverlay
                    objects={objects}
                    focusedObject={targetObject ?? objects.find((object) => object.name === sheet?.name)}
                    selectedObject={confirmedObject}
                    translation={translation}
                    isSelected={Boolean(confirmedObject) || sheet?.by === 'touch'}
                />

                {!confirmedObject && <PointingOverlay ray={pointingRay} target={targetObject} />}

                {sheet?.by === 'touch' && tapPoint && (
                    <span className="tap" style={{ left: `${tapPoint.x * 100}%`, top: `${tapPoint.y * 100}%` }}>
                        <img src={rippleOuter} alt="" />
                        <img src={rippleInner} alt="" />
                        <img src={tapPointIcon} alt="" />
                    </span>
                )}
            </div>

            <div className="camera__shade" />
            {looking && <img className="camera__guide" src={focusGuide} alt="" />}

            <ScreenNav />

            <p className="camera__hint text-15 semibold" role="status">
                {ready && !looking
                    ? <img className="camera__target" src={targetIcon} alt="" />
                    : !error && <span className="camera__dots" aria-hidden="true"><i /><i /><i /></span>}
                {hint}
            </p>

            {!isActive && (
                <button type="button" className="camera__retry primary-button text-17 semibold"
                    onClick={() => setIsActive(true)}>
                    Start camera
                </button>
            )}

            {ready && sheet && !confirmedObject && <QuestionSheet name={sheet.name} onAskWhat={askWhat} />}
        </main>
    );
}
