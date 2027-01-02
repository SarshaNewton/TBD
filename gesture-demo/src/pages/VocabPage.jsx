import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Photo } from '../components/Photo';
import PlayButton from '../components/PlayButton';
import ScreenNav from '../components/ScreenNav';
import { useStudy } from '../state/study';
import searchIcon from '../assets/icons/search.svg';
import '../styles/VocabPage.css';

const filters = [
    { label: 'All', kind: null },
    { label: 'Objects', kind: 'object' },
    { label: 'Colors', kind: 'color' },
];

const Vocab = () => {
    const [query, setQuery] = useState('');
    const [kind, setKind] = useState(null);
    const { saved } = useStudy();
    const nav = useNavigate();

    const search = query.trim().toLowerCase();
    const words = saved.filter(item =>
        (!kind || item.kind === kind) &&
        (item.word.toLowerCase().includes(search) || item.translation.toLowerCase().includes(search))
    );

    return (
        <main className="page">
            <ScreenNav />

            <header className="vocab__header">
                <h1 className="text-34 bold">Saved vocabulary</h1>
                <p className="text-15 muted">{saved.length} {saved.length === 1 ? 'word' : 'words'} in Spanish</p>
            </header>

            <label className="vocab__search">
                <img src={searchIcon} alt="" />
                <input className="text-17" type="search" placeholder="Search words" aria-label="Search words"
                    value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>

            <div className="vocab__filters">
                {filters.map(filter => (
                    <button key={filter.label} type="button" className="vocab__filter text-15 semibold"
                        aria-pressed={kind === filter.kind} onClick={() => setKind(filter.kind)}>
                        {filter.label}
                    </button>
                ))}
            </div>

            {words.length > 0
                ? <ul className="vocab__list card">
                    {words.map(item => (
                        <li key={item.id}>
                            <Photo className="vocab__photo" word={item.word} crop={item.thumb} color={item.color} />
                            <span className="vocab__word">
                                <span className="text-20 bold">{item.word}</span>
                                <span className="text-15 muted">{item.translation}</span>
                            </span>
                            <PlayButton word={item.word} />
                        </li>
                    ))}
                </ul>
                : <p className="text-15 muted">{saved.length ? 'No words found' : 'Save words in the word map to see them here'}</p>}

            <button type="button" className="vocab__practice primary-button text-17 medium"
                onClick={() => nav('/practice')}>
                Practice
            </button>
        </main>
    );
};

export default Vocab;
