import { useState } from 'react';

import { Photo } from '../components/Photo';
import PlayButton from '../components/PlayButton';
import ScreenNav from '../components/ScreenNav';
import { vocabulary } from '../data/vocabulary';
import speakerSmall from '../assets/icons/speaker-16.svg';
import speakerWhite from '../assets/icons/speaker-white-22.svg';
import '../styles/WordsInContextPage.css';

// Example content from the Figma design, which only covers "la silla"
const item = vocabulary[0];
const forms = [['una silla', 'a chair'], ['las sillas', 'the chairs']];
const sentences = [
    { before: 'La ', word: 'silla', after: ' es marrón.', translation: 'The chair is brown.' },
    { before: 'Me siento en la ', word: 'silla', after: '.', translation: 'I sit on the chair.' },
    { before: '¿Puedes traer otra ', word: 'silla', after: '?', translation: 'Can you bring another chair?' },
];
const options = ['silla', 'mesa', 'ventana'];

const WordsInContext = () => {
    const [choice, setChoice] = useState(null);

    return (
        <main className="page">
            <ScreenNav />

            <header className="context-word">
                <Photo className="context-word__photo" crop={item.thumb} />
                <div className="context-word__text">
                    <h1 className="text-30 bold">{item.word}</h1>
                    <p className="text-15 muted">{item.translation} · {item.grammar}</p>
                </div>
                <PlayButton className="context-word__play" word={item.word} icon={speakerWhite} />
            </header>

            <div className="context-forms text-15">
                {forms.map(([form, translation]) => (
                    <p key={form}><span className="semibold">{form}</span> <span className="muted">{translation}</span></p>
                ))}
            </div>

            <h2 className="section-label">EXAMPLE SENTENCES</h2>
            <ul className="context-sentences card">
                {sentences.map(({ before, word, after, translation }) => (
                    <li key={translation}>
                        <div>
                            <p className="text-17 semibold">{before}<span className="brand">{word}</span>{after}</p>
                            <p className="text-14 muted">{translation}</p>
                        </div>
                        <PlayButton className="context-sentences__play" word={before + word + after} icon={speakerSmall} />
                    </li>
                ))}
            </ul>

            <h2 className="section-label">YOUR TURN</h2>
            <section className="context-exercise card">
                <p className="text-19 semibold">Hay una ______ en el salón.</p>
                <p className="text-14 muted">There is a ___ in the living room.</p>
                <div className="context-exercise__options text-15 semibold">
                    {options.map(option => (
                        <button key={option} type="button" aria-pressed={choice === option}
                            onClick={() => setChoice(option)}>
                            {option}
                        </button>
                    ))}
                </div>
            </section>

            {/* There is no content for other words yet, so this button is disabled */}
            <button type="button" className="context-next primary-button text-17 semibold" disabled>Next word</button>
        </main>
    );
};

export default WordsInContext;
