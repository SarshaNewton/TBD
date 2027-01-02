import { useNavigate } from 'react-router';

import ScreenNav from '../components/ScreenNav';
import { useStudy } from '../state/study';
import flashcardsIcon from '../assets/icons/flashcards.svg';
import contextIcon from '../assets/icons/context.svg';
import listenIcon from '../assets/icons/listen.svg';
import wordMapIcon from '../assets/icons/word-map.svg';
import '../styles/PracticePage.css';

const needWords = ['/practice/flashcards', '/practice/listen'];

const modes = [
    { icon: flashcardsIcon, title: 'Flashcards', text: 'Flip through your words with their photos', to: '/practice/flashcards' },
    { icon: contextIcon, title: 'Words in context', text: 'Learn sentences around each word', to: '/practice/context' },
    { icon: listenIcon, title: 'Listen and repeat', text: 'Practice saying the words out loud', to: '/practice/listen' },
    { icon: wordMapIcon, title: 'Word map', text: 'Explore words related to yours', to: '/wordmap', state: { name: 'chair' } },
];

const Practice = () => {
    const nav = useNavigate();
    const { learned, saved } = useStudy();
    const learnedCount = saved.filter(({ id }) => learned.includes(id)).length;

    return (
        <main className="page">
            <ScreenNav />
            <h1 className="text-34 bold">Practice</h1>

            <section className="progress-card">
                <p className="progress-card__label">TODAY</p>
                <p className="text-22 bold">{learnedCount} of {saved.length} words learned</p>
                <div className="progress-card__bar">
                    <span style={{ width: `${learnedCount / (saved.length || 1) * 100}%` }} />
                </div>
            </section>

            <h2 className="section-label">WAYS TO PRACTICE</h2>

            <div className="modes">
                {modes.map(({ icon, title, text, to, state }) => (
                    <button key={title} type="button" className="mode card" disabled={needWords.includes(to) && !saved.length}
                        onClick={() => nav(to, { state })}>
                        <span className="mode__icon"><img src={icon} alt="" /></span>
                        <span className="mode__text">
                            <span className="text-17 semibold">{title}</span>
                            <span className="text-14 muted">{text}</span>
                        </span>
                        <span className="mode__chevron" aria-hidden="true">›</span>
                    </button>
                ))}
            </div>
        </main>
    );
};

export default Practice;
