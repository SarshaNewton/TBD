import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { BlurredRoom } from '../components/Photo';
import ScreenNav from '../components/ScreenNav';
import { SpeechRings, Waveform } from '../components/SpeechPlayer';
import { canSpeak, speak, speechProgress, stopSpeaking, useSpeaking } from '../state/speech';
import { useStudy } from '../state/study';
import speakerIcon from '../assets/icons/speaker-large.svg';
import replayIcon from '../assets/icons/replay.svg';
import micIcon from '../assets/icons/mic-outline.svg';
import '../styles/ListenRepeatPage.css';

// How long you get to say the word. Nothing is recorded, the microphone stays off.
const turnSeconds = 4;

// Runs from 0 to 1 while the word plays, or while it is your turn
const useProgress = (active, yourTurn) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        if (!active) return;
        const started = performance.now();
        let frame;
        const update = () => {
            setProgress(yourTurn ? (performance.now() - started) / 1000 / turnSeconds : speechProgress());
            frame = requestAnimationFrame(update);
        };
        frame = requestAnimationFrame(update);
        return () => {
            cancelAnimationFrame(frame);
            setProgress(0);
        };
    }, [active, yourTurn]);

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
    const [yourTurn, setYourTurn] = useState(false);
    const [heard, setHeard] = useState(null); // the last word that was played
    const speaking = useSpeaking();

    const item = words[index];
    const word = item?.word;
    const progress = useProgress(yourTurn || speaking !== null, yourTurn);

    // Say each word when it appears
    useEffect(() => {
        if (word) speak(word);
        return stopSpeaking;
    }, [word]);

    useEffect(() => {
        if (speaking === word) return () => setHeard(word);
    }, [speaking, word]);

    useEffect(() => {
        if (!yourTurn) return;
        const timer = setTimeout(() => {
            setYourTurn(false);
            setRepeated(true);
        }, turnSeconds * 1000);
        return () => clearTimeout(timer);
    }, [yourTurn]);

    if (!item) return <Navigate to="/practice" replace />;

    const last = index + 1 === words.length;

    const replay = () => {
        setYourTurn(false);
        speak(word);
    };

    const repeat = () => {
        stopSpeaking();
        setYourTurn(!yourTurn);
        if (yourTurn) setRepeated(true);
    };

    const next = () => {
        setYourTurn(false);
        if (last) return nav('/practice', { replace: true });
        setIndex(index + 1);
        setShowText(false);
        setRepeated(false);
    };

    let status = repeated ? 'Listen again or go on' : 'Now you say it';
    if (speaking === word || heard !== word) status = 'Listen';
    if (yourTurn) status = 'Say it now';

    return (
        <main className={`fullscreen answer listen-repeat ${yourTurn ? 'listen-repeat--your-turn' : ''}`}>
            <BlurredRoom blur={50} veil="#ffffff59" />
            <ScreenNav profile={false} />

            <p className="answer__context text-15">
                <span className="muted">Word</span>
                <span className="semibold">{index + 1} of {words.length}</span>
            </p>

            <SpeechRings icon={yourTurn ? micIcon : speakerIcon} active={yourTurn || speaking !== null} />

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
                {yourTurn ? 'Tap Done when you have said it' : '\u00a0'}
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
                    <span className={`answer__round ${yourTurn ? 'answer__round--on' : ''}`}><img src={micIcon} alt="" /></span>
                    {yourTurn ? 'Done' : 'Repeat after me'}
                </button>
            </div>
        </main>
    );
};

export default ListenRepeat;
