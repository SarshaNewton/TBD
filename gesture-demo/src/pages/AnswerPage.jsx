import { useState } from 'react';
import { useLocation } from 'react-router';

import { BlurredRoom } from '../components/Photo';
import ScreenNav from '../components/ScreenNav';
import { SpeechRings, Waveform } from '../components/SpeechPlayer';
import { translate } from '../data/wordMaps';
import speakerIcon from '../assets/icons/speaker-large.svg';
import replayIcon from '../assets/icons/replay.svg';
import micIcon from '../assets/icons/mic-outline.svg';

// Spoken answer. Only the look: there is no audio yet, so the player does not
// move and Replay, Save and Repeat after me are disabled.
const Answer = () => {
    const { state } = useLocation();
    const [showText, setShowText] = useState(false);

    const name = state?.name ?? 'chair';
    const answer = name === 'chair' ? 'Una silla marrón' : translate(name);

    return (
        <main className="fullscreen answer">
            <BlurredRoom blur={50} veil="#ffffff59" />
            <ScreenNav />

            <p className="answer__context text-15">
                <span className="muted">{state?.by === 'touch' ? 'You tapped' : 'You pointed at'}</span>
                <span className="semibold">the {name}</span>
            </p>

            <SpeechRings icon={speakerIcon} />

            <h1 className="answer__status text-22 semibold">Playing answer</h1>

            <button type="button" className="answer__text" aria-expanded={showText}
                onClick={() => setShowText(!showText)}>
                <span className="answer__words text-36 bold" aria-hidden={!showText}>{answer}</span>
                {!showText && <span className="answer__show text-15 semibold">Tap to show text</span>}
            </button>

            <Waveform progress={14 / 24} />
            <p className="answer__time text-13 medium muted">0:02 / 0:04</p>

            <div className="answer__actions text-13 medium muted">
                <button type="button" disabled>
                    <span className="answer__round"><img src={replayIcon} alt="" /></span>
                    Replay
                </button>
                <button type="button" className="answer__save primary-button text-17 medium" disabled>Save</button>
                <button type="button" disabled>
                    <span className="answer__round"><img src={micIcon} alt="" /></span>
                    Repeat after me
                </button>
            </div>
        </main>
    );
};

export default Answer;
