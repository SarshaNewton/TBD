import { useSyncExternalStore } from 'react';

import recordings from '../data/recordings.json';

// Plays the recorded Spanish words in public/audio/es. recordings.json says which
// file belongs to which text. They are recordings, and not the voice of the phone,
// so everyone hears the same natural voice, also without internet.
const player = new Audio(); // one player: phones allow sound per player, after a tap
let current = null; // the text that was asked for last
let speaking = null; // the text you hear now
const listeners = new Set();

const setSpeaking = (text) => {
    speaking = text;
    listeners.forEach((listener) => listener());
};

player.addEventListener('playing', () => setSpeaking(current));
player.addEventListener('ended', () => setSpeaking(null));

export const canSpeak = (text) => text in recordings;

export const speak = (text) => {
    if (!canSpeak(text)) return;
    current = text;
    player.src = `/audio/es/${recordings[text]}.mp3`;
    // Fails when another word interrupts this one, or before the first tap on the page
    player.play().catch(() => { if (current === text) setSpeaking(null); });
};

// How far the sound is, from 0 to 1
export const speechProgress = () => (
    player.duration ? Math.min(player.currentTime / player.duration, 1) : 0
);

export const stopSpeaking = () => {
    current = null;
    player.pause();
    setSpeaking(null);
};

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

// The text you hear now, or null
export const useSpeaking = () => useSyncExternalStore(subscribe, () => speaking);
