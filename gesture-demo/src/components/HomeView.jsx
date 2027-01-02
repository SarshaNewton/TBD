import { useState } from 'react';

import { findLanguage } from '../data/languages';
import { useStudy } from '../state/study';
import LanguageButton from './LanguageButton';
import LanguagePanel from './LanguagePanel';
import Viewfinder from './Viewfinder';
import '../styles/HomePage.css';

// What Home looks like. Used by the Home page, and once more (leaving) on top of the
// camera page, where the viewfinder opens up into the camera.
const HomeView = ({ leaving = false, firstObject, onCamera, onBook, onLeft }) => {
    const { learning, setLearning } = useStudy();
    const language = findLanguage(learning);
    const [choosing, setChoosing] = useState(false);

    return (
        <div className={`home ${leaving ? 'home--leaving' : ''}`} inert={leaving}>
            <div className="home__language">
                <LanguageButton language={language} open={choosing}
                    onClick={() => setChoosing((open) => !open)} />
            </div>

            <div className="home__greeting">
                <h1 aria-label={language.greeting} lang={language.code} key={language.code}>
                    {[...language.greeting].map((letter, i) => (
                        <span key={i} aria-hidden="true" style={{ animationDelay: `${i * 0.05}s` }}>{letter}</span>
                    ))}
                </h1>
                <p>What do you want to learn today?</p>
            </div>

            <div className="home__finder">
                {leaving && <span className="home__hole" onAnimationEnd={onLeft} />}
                <Viewfinder language={language} first={firstObject} still={leaving || choosing} onOpen={onCamera} />
            </div>

            <button type="button" className="book" onClick={onBook}>
                <span className="book__spine" />
                <span className="book__text">
                    <span className="book__label">MY</span>
                    <span className="book__title">Vocabulary book</span>
                </span>
                <span className="book__chevron" aria-hidden="true">›</span>
            </button>

            {!leaving && (
                <LanguagePanel open={choosing} selected={language}
                    onSelect={setLearning} onClose={() => setChoosing(false)} />
            )}
        </div>
    );
};

export default HomeView;
