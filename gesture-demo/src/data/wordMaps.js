import associations from './word_associations.json';
import translations from './translations.json';
import verbPhrases from './verb_phrases.json';

// Word maps from the Figma design, keyed by the English object name.
// Positions are the center of each word on the 430 x 932 Figma frame.
// "opens" is the map a word leads to, "back" is the word you came from.
const designed = {
    chair: {
        word: 'la silla', translation: 'chair', center: [215, 470],
        words: [
            { word: 'sentarse', translation: 'to sit', at: [118.5, 290.5], opens: 'sit' },
            { word: 'marrón', translation: 'brown', at: [322, 300.5], color: '#ac7f5e' },
            { word: 'el armazón', translation: 'frame', at: [345, 585] },
            { word: 'cómodo', translation: 'comfortable', at: [300.5, 690.5] },
            { word: 'la tela', translation: 'fabric', at: [113, 661.5], opens: 'fabric' },
        ],
    },
    sit: {
        word: 'sentarse', translation: 'to sit', center: [215, 480],
        title: 'sentarse', subtitle: 'to sit, with phrases you can use',
        words: [
            { word: 'Estoy sentada', translation: 'I am sitting', at: [112.5, 300.5] },
            { word: 'Me acabo de sentar', translation: 'I just sat down', at: [300.5, 280.5] },
            { word: 'la silla', translation: 'chair', at: [372, 480.5], back: true },
            { word: 'Me senté', translation: 'I sat down', at: [322, 660.5] },
            { word: '¡Siéntate!', translation: 'Sit down!', at: [108, 650.5] },
            { word: '¿Me puedo sentar?', translation: 'Can I sit?', at: [215.5, 770.5] },
        ],
    },
    fabric: {
        word: 'la tela', translation: 'fabric', center: [215, 480],
        title: 'la tela', subtitle: 'fabric, and what it can be made of',
        words: [
            { word: 'el algodón', translation: 'cotton', at: [112.5, 300.5] },
            { word: 'la pana', translation: 'corduroy, like this chair', at: [301, 280.5] },
            { word: 'la silla', translation: 'chair', at: [372, 480.5], back: true },
            { word: 'la lana', translation: 'wool', at: [322, 660.5] },
            { word: 'el lino', translation: 'linen', at: [108.5, 650.5] },
            { word: 'el terciopelo', translation: 'velvet', at: [215.5, 770.5] },
        ],
    },
};

// Positions for the other maps, by number of words
const positions = {
    1: [[215, 700]],
    2: [[112, 300], [318, 640]],
    3: [[112, 300], [215, 700], [318, 300]],
    4: [[112, 300], [112, 640], [318, 640], [318, 300]],
    5: [[112, 300], [112, 640], [215, 760], [318, 640], [318, 300]],
    6: [[112, 380], [112, 676], [215, 788], [318, 676], [318, 380], [215, 268]],
};

const place = (words) => words.map((item, i) => ({ ...item, at: positions[words.length][i] }));

// The name of a map around a related word, like "el agua" or "beber"
const sharedPrefix = 'word:';

// Every word with the objects it belongs to, so maps can lead to each other
const objectsByWord = {};
for (const [name, word] of Object.entries(translations)) {
    (associations.es[word] ?? []).forEach((related, i) => {
        const entry = objectsByWord[related] ??= { translation: associations.en[name][i], objects: [] };
        // "table" and "dining table" are the same word in Spanish
        if (!entry.objects.some((object) => object.word === word)) {
            entry.objects.push({ word, translation: name, opens: name });
        }
    });
}

// Let a word open its own map when it is a verb or also belongs to another object
const link = (item, center) => {
    if (item.opens || item.back) return item;
    const others = objectsByWord[item.word]?.objects.filter((object) => object.word !== center) ?? [];
    return others.length || verbPhrases[item.word] ? { ...item, opens: sharedPrefix + item.word } : item;
};

const findMap = (name, from) => {
    if (designed[name]) return designed[name];

    if (name.startsWith(sharedPrefix)) {
        const word = name.slice(sharedPrefix.length);
        const { translation, objects } = objectsByWord[word];
        const known = objects.some((object) => object.word === from?.word);
        const related = from && !known ? [...objects, from] : objects;
        // A verb shows what you can do and say with it, next to its objects
        const phrases = (verbPhrases[word] ?? []).slice(0, 6 - related.length);
        return {
            word,
            translation,
            center: [215, phrases.length + related.length > 5 ? 510 : 470],
            title: word,
            subtitle: `${translation}, ${phrases.length ? 'with phrases you can use' : 'and what it goes with'}`,
            words: place([...phrases, ...related]),
        };
    }

    const word = translations[name] || name;
    const english = associations.en[name] ?? [];
    const spanish = associations.es[word] ?? [];

    return {
        word,
        translation: name,
        center: [215, 470],
        words: place(english.map((translation, i) => ({ word: spanish[i] ?? translation, translation }))),
    };
};

// "from" is the word in the middle of the map you came from
export const getWordMap = (name, from) => {
    const map = findMap(name, from);

    return {
        ...map,
        words: map.words.map((item) => (
            item.word === from?.word ? { ...item, opens: undefined, back: true } : link(item, map.word)
        )),
    };
};

export const translate = (name) => designed[name]?.word ?? (translations[name] || name);
