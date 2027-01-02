let translatorPromise
const translationCache = new Map()

export function initializeTranslator() {
    if (!translatorPromise) {
        // The library is large, so it is only loaded when a translation is needed
        translatorPromise = import('@huggingface/transformers').then(({ pipeline }) => pipeline(
            'translation', 'Xenova/opus-mt-en-es', {dtype: 'q8'}
        )).catch(error => {
            translatorPromise = null
            throw error
        })
    }
    return translatorPromise
}

export async function translateText(text) {
    if (!translationCache.has(text)) {
        const request = initializeTranslator()
        .then(async translator => {
            const result = await translator(text)
            return result[0].translation_text
        })
        .catch(error => {
            translationCache.delete(text)
            throw error
        })

        // Caching in the event of incomplete request
        translationCache.set(text, request)
    }

    return translationCache.get(text)
}