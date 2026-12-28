import { FilesetResolver, TextToSpeech } from "@mediapipe/tasks-audio";

// Use Kokoro-82M ("kokoro_int8_gpu_fp16.litertlm", delegate: "GPU") or Phonon 31M ("phonon_int8.litertlm", ~87 MB CPU).
export async function tts ()  { 
    return await TextToSpeech.createFromOptions( {
        baseOptions: {
            modelAssetPath: "kokoro_int8_gpu_fp16.litertlm",
            delegate: "GPU",
        },
        defaultVoiceId: "ef_dora",
    });

}

