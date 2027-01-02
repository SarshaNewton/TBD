import { useEffect, useRef } from 'react';

import { languages } from '../data/languages';
import Flag from './Flag';
import './LanguagePanel.css';

const CLOSE_MS = 260; // just long enough to see the ring move to the new flag

// Slides down from the top of Home to choose the language you want to learn.
const LanguagePanel = ({ open, selected, onSelect, onClose }) => {
    const timer = useRef();

    useEffect(() => {
        if (!open) return;
        const onKey = (event) => { if (event.key === 'Escape') onClose(); };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, [open, onClose]);

    // Closed some other way, or left the page: no need to close again
    useEffect(() => () => clearTimeout(timer.current), [open]);

    // The language changes right away, only the panel waits a moment
    const choose = (name) => {
        onSelect(name);
        clearTimeout(timer.current);
        timer.current = setTimeout(onClose, CLOSE_MS);
    };

    return (
        <>
            <div className={`dim ${open ? 'is-open' : ''}`} onClick={onClose} />
            <section className={`language-panel ${open ? 'is-open' : ''}`} inert={!open}
                aria-label="Choose a language">
                <h2>I want to learn</h2>
                <div className="language-panel__flags">
                    {languages.map(({ name, flag }) => (
                        <button key={name} type="button" aria-pressed={name === selected.name}
                            onClick={() => choose(name)}>
                            <span className="language-panel__ring"><Flag src={flag} /></span>
                            {name}
                        </button>
                    ))}
                </div>
            </section>
        </>
    );
};

export default LanguagePanel;
