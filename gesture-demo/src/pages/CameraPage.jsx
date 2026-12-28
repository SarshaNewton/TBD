import {useNavigate} from "react-router";
import {useEffect, useCallback, useState} from "react";

import {useCamera} from "../hooks/useCamera";
import {useGestures} from "../hooks/useGestures";
import { useTranslation } from "../hooks/useTranslation";
import {useHandTracking} from "../hooks/useHandTracking";
import {useObjectDetection} from "../hooks/useObjectDetection";
import {useAudio} from '../hooks/useAudio'

import CameraFeed from "../components/CameraFeed";
import PointingOverlay from "../components/PointingOverlay";
import ObjectOverlay from "../components/ObjectOverlay";

import {translateText} from "../services/translationService";

import "../styles/CameraPage.css";

export default function CameraPage() {
    const navigate = useNavigate()
    const [outputSelected, setOutputSelected] = useState(false);
    const [confirmedObject, setConfirmedObject] = useState(null)
    const{ videoRef, isActive, setIsActive, error: cameraError } = useCamera();
    const{ objects, error: detectionError, isLoading: detectionLoading } = useObjectDetection(videoRef, isActive);
    const{ handLandmarks, isLoading: handLoading, error: handError } = useHandTracking(videoRef, isActive);
    const{ pointingRay, targetObject, selectedObject } = useGestures(handLandmarks, objects, videoRef);
    const { translation, isLoading: translationLoading, error: translationError } = useTranslation(targetObject?.name);
    const { audioRef, ttsAgent, setSpeech, isLoading: audioLoading, error: audioError} = useAudio(translation);

    const handleObjectSelection = useCallback((object) => {
        if (!object) return

        navigate('/wordmap', {
            state: {
                name: object.name
            }
        })
    }, [navigate])

    useEffect(() => {
        if (selectedObject && !confirmedObject) {
            setConfirmedObject(selectedObject)
        }
    }, [selectedObject, confirmedObject])

    useEffect(() => {
        if (!confirmedObject) return

        const timer = setTimeout(() => {
            handleObjectSelection(confirmedObject)
        }, 800)

        return () => clearTimeout(timer)
    }, [confirmedObject, handleObjectSelection])

    return (
        <main>
            <h1>Camera Page</h1>
            
            {!outputSelected && <> 
                <p>Choose an output modality.</p>
                <button onClick={() => {setSpeech(false); setOutputSelected(true); }}>Text</button>
                <button onClick={() => {
                    setSpeech(true);
                    setOutputSelected(true);
                    const utterance = new SpeechSynthesisUtterance("");
                    utterance.lang = "en-US";
                    window.speechSynthesis.speak(utterance);
                }
                }>Text And Speech</button>
            </>}

            {outputSelected && <button onClick={() => {
                setIsActive(!isActive);
                if (isActive) setOutputSelected(false);
                }}
            >
                {isActive ? 'Stop Camera' : 'Start Camera'}
            </button>}
            
            

            {cameraError && <p>{cameraError}</p>}

            {detectionLoading && <p>Loading object detection...</p>}
            {detectionError && <p>{detectionError}</p>}

            {handLoading && <p>Loading hand tracker...</p>}
            {handError && <p>{handError}</p>}

            {audioLoading && <p>Loading audio..</p>}
            {audioError && <p>{audioError}</p>}

            

            <p>Target: {targetObject?.name ?? 'None'}</p>
            <p>Selected: {selectedObject?.name ?? 'None'}</p>

            <div className="camera-container">

                <CameraFeed videoRef={videoRef} />

                <ObjectOverlay
                    objects={objects}
                    targetObject={targetObject}
                    selectedObject={confirmedObject}
                    translation={translation}
                    onSelect={handleObjectSelection}
                />

                {!confirmedObject && (
                    <PointingOverlay
                        ray={pointingRay}
                        target={targetObject}
                    />
                )}
            </div>
            
            <ul>
                {objects.map((object, index) => (
                    <li key={index}>
                        {object.name}
                    </li>
                ))}
            </ul>
        </main>
    )
}