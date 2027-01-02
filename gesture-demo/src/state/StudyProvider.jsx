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

// Also per tab: the ids of the words you answered "I know it" to in Flashcards
const learnedKey = 'learned-words';

const loadLearned = () => {
    try {
        return JSON.parse(sessionStorage.getItem(learnedKey)) ?? [];
    } catch {
        return [];
    }
};

// Also per tab: who is taking part, filled in by the researcher in Profile
const participantKey = 'participant';
const firstParticipant = { number: '01', session: '1' };

const loadParticipant = () => {
    try {
        return JSON.parse(sessionStorage.getItem(participantKey)) ?? firstParticipant;
    } catch {
        return firstParticipant;
    }
};

const StudyProvider = ({ children }) => {
    const [speaking, setSpeaking] = useState('English');
    const [learning, setLearning] = useState('Spanish');
    const [outputMode, setOutputMode] = useState('text');   // 'text' or 'audio'
    const [firstInput, setFirstInput] = useState('touch');  // 'touch' or 'gesture'
    const [learned, setLearned] = useState(loadLearned);

    const [saved, setSaved] = useState(loadSaved);
    const [participant, setParticipant] = useState(loadParticipant);

    useEffect(() => {
        try {
            sessionStorage.setItem(participantKey, JSON.stringify(participant));
        } catch { /* no storage: lasts until a reload */ }
    }, [participant]);

    useEffect(() => {
        try {
            sessionStorage.setItem(savedKey, JSON.stringify(saved));
        } catch { /* no storage, for example in private mode: the words last until a reload */ }
    }, [saved]);

    useEffect(() => {
        try {
            sessionStorage.setItem(learnedKey, JSON.stringify(learned));
        } catch { /* no storage: lasts until a reload */ }
    }, [learned]);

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
        participant, setParticipant,
    }), [speaking, learning, outputMode, firstInput, learned, saved, toggleSaved, participant]);

    return <StudyContext value={value}>{children}</StudyContext>;
};

export default StudyProvider;
