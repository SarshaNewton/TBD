import { useEffect, useState } from 'react';

import { useViewfinderMotion } from '../hooks/useViewfinderMotion';
import { getViewfinderObjects } from '../data/viewfinderObjects';
import corners from '../assets/viewfinder/corners.svg';
import cameraIcon from '../assets/viewfinder/camera.svg';
import './Viewfinder.css';

const SHOW_MS = 2800;
const LEAVE_MS = 300; // same as the transition in Viewfinder.css

// The button on Home that opens the camera. It frames a chair, a plant and a cup in turn.
// still: keeps showing the same object, for when a panel is open or the camera opens.
const Viewfinder = ({ language, first = 0, still = false, onOpen }) => {
    const [step, setStep] = useState(first);
    const [leaving, setLeaving] = useState(false);
    const { finderRef, cornersRef, objectRef } = useViewfinderMotion(step);

    const objects = getViewfinderObjects(language.name);
    const index = step % objects.length;
    const { word } = objects[index];

    useEffect(() => {
        if (still) return;
        const timer = leaving
            ? setTimeout(() => { setStep((current) => current + 1); setLeaving(false); }, LEAVE_MS)
            : setTimeout(() => setLeaving(true), SHOW_MS - LEAVE_MS);
        return () => clearTimeout(timer);
    }, [leaving, still]);

    return (
        <button type="button" className="viewfinder" ref={finderRef}
            aria-label="Open camera" onClick={() => onOpen?.(index)}>
            <img className="viewfinder__corners" ref={cornersRef} src={corners} alt="" />

            <span className="viewfinder__object" ref={objectRef}>
                {objects.map(({ name, picture }, i) => (
                    <img key={name} src={picture} alt=""
                        className={i === index && !leaving ? 'is-shown' : undefined} />
                ))}
            </span>

            <span className="viewfinder__word" lang={language.code} key={`${language.code}-${step}`}>{word}</span>

            <span className="viewfinder__camera"><img src={cameraIcon} alt="" /></span>
        </button>
    );
};

export default Viewfinder;
