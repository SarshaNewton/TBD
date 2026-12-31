import { useCallback, useEffect, useMemo, useState } from 'react';

import { toVocabularyItem, vocabulary } from '../data/vocabulary';
import { StudyContext } from './study';

// Kept per browser tab, so the next participant starts with a clean list in a new tab
const savedKey = 'saved-words';

const loadSaved = () => {
    try {
        return JSON.parse(sessionStorage.getItem(savedKey)) ?? vocabulary;
    } catch {
        return vocabulary;
    }
};

const StudyProvider = ({ children }) => {
    const [speaking, setSpeaking] = useState('English');
    const [learning, setLearning] = useState('Spanish');
    const [outputMode, setOutputMode] = useState('text');   // 'text' or 'audio'
    const [firstInput, setFirstInput] = useState('touch');  // 'touch' or 'gesture'
    const [learned, setLearned] = useState(['silla', 'planta', 'ventana']);

    const [saved, setSaved] = useState(loadSaved);

    useEffect(() => {
        try {
            sessionStorage.setItem(savedKey, JSON.stringify(saved));
        } catch { /* no storage, for example in private mode: the words last until a reload */ }
    }, [saved]);

    // Save a word, or remove it when it was already saved. The newest word comes first.
    const toggleSaved = useCallback((entry) => setSaved((items) => {
        const others = items.filter((item) => item.word !== entry.word);
        return others.length < items.length ? others : [toVocabularyItem(entry), ...items];
    }), []);

    const value = useMemo(() => ({
        speaking, setSpeaking,
        learning, setLearning,
        outputMode, setOutputMode,
        firstInput, setFirstInput,
        learned, setLearned,
        saved, toggleSaved,
    }), [speaking, learning, outputMode, firstInput, learned, saved, toggleSaved]);

    return <StudyContext value={value}>{children}</StudyContext>;
};

export default StudyProvider;
