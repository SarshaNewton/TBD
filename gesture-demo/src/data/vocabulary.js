import translations from './translations.json';
import verbPhrases from './verb_phrases.json';

// Example words from the Figma design. The vocabulary starts with these,
// and words you save in the word map are added.
// thumb and card say which part of the example photo to show:
// focus is the point in the photo to center on, zoom is the photo width in % of its frame.
export const vocabulary = [
    {
        id: 'silla', word: 'la silla', translation: 'chair', kind: 'object', grammar: 'feminine noun',
        thumb: { focus: [0.71, 0.77], zoom: 238.1 }, card: { focus: [0.7, 0.743], zoom: 200 },
    },
    {
        id: 'planta', word: 'la planta', translation: 'plant', kind: 'object', grammar: 'feminine noun',
        thumb: { focus: [0.48, 0.53], zoom: 416.67 }, card: { focus: [0.48, 0.53], zoom: 200 },
    },
    {
        id: 'ventana', word: 'la ventana', translation: 'window', kind: 'object', grammar: 'feminine noun',
        thumb: { focus: [0.71, 0.24], zoom: 333.33 }, card: { focus: [0.71, 0.3], zoom: 200 },
    },
    {
        id: 'alfombra', word: 'la alfombra', translation: 'rug', kind: 'object', grammar: 'feminine noun',
        thumb: { focus: [0.6, 0.9], zoom: 333.33 }, card: { focus: [0.6, 0.87], zoom: 200 },
    },
    {
        id: 'marron', word: 'marrón', translation: 'brown', kind: 'color', grammar: 'adjective',
        color: '#ac7f5e',
    },
];

const objects = new Set(Object.values(translations));
const colors = {
    'marrón': '#ac7f5e', rojo: '#c8372d', verde: '#4f8a4b', amarillo: '#f0c93a',
    blanco: '#fff', gris: '#9a9aa0', negro: '#1f1f22',
};
const verbs = new Set([...Object.keys(verbPhrases), 'sentarse']);
const feminineWithEl = ['el agua', 'el ala'];

const getGrammar = (word) => {
    if (verbs.has(word)) return 'verb';
    if (/^(la|las) /.test(word) || feminineWithEl.includes(word)) return 'feminine noun';
    if (/^(el|los) /.test(word)) return 'masculine noun';
    if (word === 'tarde') return 'adverb';
    return /[ ¡¿]/.test(word) || /^[A-ZÁÉÍÓÚ]/.test(word) ? 'phrase' : 'adjective';
};

// A word from the word map as a vocabulary item. Instead of a photo it gets
// an illustration, if there is one in illustrations.json.
export const toVocabularyItem = ({ word, translation }) => (
    vocabulary.find((item) => item.word === word) ?? {
        id: word,
        word,
        translation,
        kind: colors[word] ? 'color' : objects.has(word) ? 'object' : 'other',
        grammar: getGrammar(word),
        color: colors[word],
    }
);
