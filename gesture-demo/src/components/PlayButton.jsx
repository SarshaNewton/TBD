import { useEffect } from 'react';

import { canSpeak, speak, stopSpeaking, useSpeaking } from '../state/speech';
import speaker from '../assets/icons/speaker.svg';
import './PlayButton.css';

// Pronunciation button. Disabled when there is no recording of the word.
const PlayButton = ({ word, icon = speaker, className = '', children }) => {
    const speaking = useSpeaking() === word;

    // Be quiet when you leave the screen or flip the card
    useEffect(() => stopSpeaking, []);

    return (
        <button type="button" className={`play-button ${speaking ? 'play-button--on' : ''} ${className}`}
            disabled={!canSpeak(word)} aria-label={`Listen to ${word}`}
            onClick={(event) => {
                event.stopPropagation(); // do not flip the flashcard
                speak(word);
            }}>
            <img src={icon} alt="" />
            {children}
        </button>
    );
};

export default PlayButton;
