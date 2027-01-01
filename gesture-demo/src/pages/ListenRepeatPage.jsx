import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { BlurredRoom } from '../components/Photo';
import ScreenNav from '../components/ScreenNav';
import { SpeechRings, Waveform } from '../components/SpeechPlayer';
import { maxSeconds, useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { canSpeak, playClip, speak, speechProgress, stopSpeaking, useSpeaking } from '../state/speech';
import { useStudy } from '../state/study';
import speakerIcon from '../assets/icons/speaker-large.svg';
import replayIcon from '../assets/icons/replay.svg';
import micIcon from '../assets/icons/mic-outline.svg';
import '../styles/ListenRepeatPage.css';

const ownVoice = 'own-voice';

// Runs from 0 to 1 while the word, or the learner, can be heard
const useProgress = (active, recording) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!active) return;
        const started = performance.now();
        let frame;
        const update = () => {
            setProgress(recording ? (performance.now() - started) / 1000 / maxSeconds : speechProgress());
            frame = requestAnimationFrame(update);
        };
        frame = requestAnimationFrame(update);
        return () => {
            cancelAnimationFrame(frame);
            setProgress(0);
        };
    }, [active, recording]);

    return progress;
};

const wordSize = ({ length }) => length <= 12 ? 'text-36' : length <= 18 ? 'text-28' : 'text-22';

const ListenRepeat = () => {
    const nav = useNavigate();
    const { saved } = useStudy();
    const [words] = useState(() => saved.filter(({ word }) => canSpeak(word)));
    const [index, setIndex] = useState(0);
    const [showText, setShowText] = useState(false);
    const [repeated, setRepeated] = useState(false);
    const [heard, setHeard] = useState(null); // the last word that was played
    const speaking = useSpeaking();
    const clip = useRef(null);

    const { recording, failed, start, stop, cancel } = useVoiceRecorder((blob, seconds) => {
        URL.revokeObjectURL(clip.current);
        clip.current = URL.createObjectURL(blob);
        setRepeated(true);
        playClip(ownVoice, clip.current, seconds);
    });

    const item = words[index];
    const word = item?.word;
    const progress = useProgress(recording || speaking !== null, recording);

    // Say each word when it appears
    useEffect(() => {
        if (word) speak(word);
        return stopSpeaking;
    }, [word]);

    useEffect(() => {
        if (speaking === word) return () => setHeard(word);
    }, [speaking, word]);

    useEffect(() => () => URL.revokeObjectURL(clip.current), []);

    if (!item) return <Navigate to="/practice" replace />;

    const last = index + 1 === words.length;

    const replay = () => {
        cancel();
        speak(word);
    };

    const repeat = () => {
        if (recording) return stop();
        stopSpeaking(); // otherwise the microphone hears the word too
        start();
    };

    const next = () => {
        cancel();
        if (last) return nav('/practice', { replace: true });
        setIndex(index + 1);
        setShowText(false);
        setRepeated(false);
    };

    let status = repeated ? 'Listen again or go on' : 'Now you say it';
    if (speaking === word || heard !== word) status = 'Listen';
    if (speaking === ownVoice) status = 'This is you';
    if (failed) status = 'Say it out loud';
    if (recording) status = 'Say it now';

    return (
        <main className={`fullscreen answer listen-repeat ${recording ? 'listen-repeat--recording' : ''}`}>
            <BlurredRoom blur={50} veil="#ffffff59" />
            <ScreenNav profile={false} />

            <p className="answer__context text-15">
                <span className="muted">Word</span>
                <span className="semibold">{index + 1} of {words.length}</span>
            </p>

            <SpeechRings icon={recording ? micIcon : speakerIcon} active={recording || speaking !== null} />

            <h1 className="answer__status text-22 semibold" aria-live="polite">{status}</h1>

            <button type="button" className="answer__text" aria-expanded={showText}
                onClick={() => setShowText(!showText)}>
                <span className="listen-repeat__word answer__words" aria-hidden={!showText}>
                    <span className={`${wordSize(word)} bold`}>{word}</span>
                    <span className="text-17 muted">{item.translation}</span>
                </span>
                {!showText && <span className="answer__show text-15 semibold">Tap to show text</span>}
            </button>

            <Waveform progress={progress} />
            <p className="answer__time text-13 medium muted">
                {failed ? 'The microphone is not available' : recording ? 'Tap Stop when you are done' : '\u00a0'}
            </p>

            <div className="answer__actions text-13 medium muted">
                <button type="button" onClick={replay}>
                    <span className="answer__round"><img src={replayIcon} alt="" /></span>
                    Replay
                </button>
                <button type="button" className="answer__save primary-button text-17 medium" onClick={next}>
                    {last ? 'Done' : 'Next'}
                </button>
                <button type="button" onClick={repeat}>
                    <span className={`answer__round ${recording ? 'answer__round--on' : ''}`}><img src={micIcon} alt="" /></span>
                    {recording ? 'Stop' : 'Repeat after me'}
                </button>
            </div>
        </main>
    );
};

export default ListenRepeat;
