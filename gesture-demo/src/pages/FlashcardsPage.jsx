import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { Photo } from '../components/Photo';
import PlayButton from '../components/PlayButton';
import ScreenNav from '../components/ScreenNav';
import { useStudy } from '../state/study';
import '../styles/FlashcardsPage.css';

const Flashcards = () => {
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const { saved, setLearned } = useStudy();
    const nav = useNavigate();

    const item = saved[index];
    const flip = () => setFlipped(!flipped);

    if (!item) return <Navigate to="/vocab" replace />;

    const answer = (known) => {
        setLearned(learned => {
            const others = learned.filter(id => id !== item.id);
            return known ? [...others, item.id] : others;
        });

        if (index + 1 === saved.length) {
            nav('/practice', { replace: true });
            return;
        }
        setIndex(index + 1);
        setFlipped(false);
    };

    return (
        <main className="page flashcards">
            <ScreenNav profile={false} />
            <h1 className="flashcards__title text-17 semibold">Flashcards</h1>
            <p className="flashcards__counter text-15 semibold">{index + 1} / {saved.length}</p>

            <div className="flashcards__progress">
                <span style={{ width: `${(index + 1) / saved.length * 100}%` }} />
            </div>

            <div className="flashcards__stack">
                <span className="flashcards__behind flashcards__behind--2" />
                <span className="flashcards__behind flashcards__behind--1" />
                <div className={`flashcard ${flipped ? '' : 'flashcard--front'}`} onClick={flip}>
                    <Photo className="flashcard__photo" word={item.word} crop={item.card} color={item.color}>
                        {/* Without a picture, the front asks for the word in English */}
                        {!flipped && <span className="text-30 bold">{item.translation}</span>}
                    </Photo>
                    {flipped && <>
                        <span className="flashcard__tag text-13 semibold">{item.grammar}</span>
                        <span className="text-38 bold">{item.word}</span>
                        <span className="text-17 muted">{item.translation}</span>
                        <PlayButton className="flashcard__play text-15 semibold" word={item.word}>Listen</PlayButton>
                    </>}
                </div>
            </div>

            <button type="button" className="flashcards__hint text-14 muted" onClick={flip}>
                {flipped ? 'Tap the card to flip it back' : 'Tap the card to see the word'}
            </button>

            <div className="flashcards__answers text-17 semibold">
                <button type="button" className="flashcards__learning" onClick={() => answer(false)}>Still learning</button>
                <button type="button" className="primary-button" onClick={() => answer(true)}>I know it</button>
            </div>
        </main>
    );
};

export default Flashcards;
