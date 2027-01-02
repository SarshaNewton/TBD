import translations from './translations.json';
import chair from '../assets/viewfinder/chair.svg';
import plant from '../assets/viewfinder/plant.svg';
import cup from '../assets/viewfinder/cup.svg';

// What the viewfinder on Home shows, one after the other. All three are objects
// the camera can find; the names are the ones the camera uses.
// The Dutch and Chinese words come from the design prototype, which has no cup.
const objects = [
    { name: 'chair', picture: chair, words: { Dutch: 'de stoel', Chinese: '椅子' } },
    { name: 'potted plant', picture: plant, words: { Dutch: 'de plant', Chinese: '植物' } },
    { name: 'cup', picture: cup, words: {} },
];

// Objects without a word in the chosen language are left out
export const getViewfinderObjects = (language) => objects
    .map(({ name, picture, words }) => ({
        name, picture, word: language === 'Spanish' ? translations[name] : words[language],
    }))
    .filter(({ word }) => word);
