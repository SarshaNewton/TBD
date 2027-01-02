import spanish from '../assets/flags/spanish.svg';
import dutch from '../assets/flags/dutch.svg';
import chinese from '../assets/flags/chinese.svg';

// The languages you can choose to learn. Dutch and Chinese only change Home for now:
// the word lists for the camera and the word map are in Spanish.
export const languages = [
    { name: 'Spanish', code: 'es', greeting: '¡Hola!', flag: spanish },
    { name: 'Dutch', code: 'nl', greeting: 'Hoi!', flag: dutch },
    { name: 'Chinese', code: 'zh-Hans', greeting: '你好!', flag: chinese },
];

export const findLanguage = (name) => languages.find((language) => language.name === name) ?? languages[0];
