import {useEffect, useRef, useState} from 'react';
import { tts } from '../services/textToSpeechService';

export function useAudio(word) {

    const [isSpeech, setSpeech] = useState(false);
    const [ttsAgent, setTTSAgent] = useState(null);
    const audioRef = useRef(null);
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // const [audio, setAudio] = useState(null);

    function windowHasSpeechSynthesis () {
        return ("speechSynthesis" in window);
    }

    async function setupTTS() {
        try {
           setTTSAgent(await tts());
        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        if(!isSpeech) return;
        setLoading(true);
        setupTTS();
        setLoading(false);
    },[isSpeech]);

    useEffect(() => {
        setError(word);
        
        if(!word) return;

        setError("after");

        if (!isSpeech ) return;
        try {
            setError("playing audio");
            if (windowHasSpeechSynthesis()) {
                setError("speechSynthesis");
                speakFallback();
                return;
            }
            playAudio();
        } catch (error) {
            console.log(error);
            setError(error)
        }
    }, [word]);

    // Create audio engine
    useEffect(() => {
        if (windowHasSpeechSynthesis()) return;

        audioRef.current = new AudioContext();
        return () => {
            audioRef.current?.close();
        };
    }, []);

    function speakFallback() {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = "es-ES";
        window.speechSynthesis.speak(utterance);
    }

    async function playAudio () {
        const audioRefCurr = audioRef.current;
        if(!audioRefCurr) return;

        audioRefCurr.resume();
        const audio = await ttsAgent.synthesize(word);
        const buffer = audioRefCurr.createBuffer(1, audio.samples.length, audio.sampleRateHz);
        buffer.copyToChannel(audio.samples, 0);
        const source = audioRefCurr.createBufferSource();
        source.buffer = buffer;
        source.connect(audioRefCurr.destination);
        source.start();
    }

    return {
        audioRef: audioRef,
        ttsAgent: ttsAgent,
        setTTSAgent: setTTSAgent,
        isLoading: isLoading,
        error: error,
        isSpeech: isSpeech,
        setSpeech: setSpeech
    }

}