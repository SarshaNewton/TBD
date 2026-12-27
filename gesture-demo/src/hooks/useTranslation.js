import { useState, useEffect } from 'react';
import { translateText } from '../services/translationService';

export function useTranslation(text) {
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!text) return;

        let cancelled = false;

        translateText(text)
            .then(translation => {
                if (!cancelled) {
                    setResult({
                        source: text,
                        translation
                    });
                }
            })
            .catch(error => {
                if (!cancelled) {
                    setResult({
                        source: text,
                        translation: null,
                        error: error.message || 'Translation failed'
                    });
                }
            })
    
        return () => {
            cancelled = true;
        }
    }, [text]);

    const hasResult = result !== null && result.source === text

    return {
        translation: hasResult ? result.translation : null,

        isLoading: Boolean(text && !hasResult),

        error: hasResult ? result.error : null
    }
}