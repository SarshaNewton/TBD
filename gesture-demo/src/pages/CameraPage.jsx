import {useCamera} from "../hooks/useCamera";
import {useObjectDetection} from "../hooks/useObjectDetection";

import CameraFeed from "../components/CameraFeed";
import ObjectOverlay from "../components/ObjectOverlay";
import "../styles/CameraPage.css";

export default function CameraPage() {
    const{ videoRef, isActive, setIsActive, error: cameraError } = useCamera();
    const{ objects, error: detectionError, isLoading } = useObjectDetection(videoRef, isActive);

    return (
        <main>
            <h1>Camera Page</h1>
            <button onClick={() => setIsActive(!isActive)}>
                {isActive ? 'Stop Camera' : 'Start Camera'}
            </button>

            {cameraError && <p>{cameraError}</p>}

            {isLoading && <p>Loading object detector...</p>}
            {detectionError && <p>{detectionError}</p>}

            <div className="camera-container">
                <CameraFeed videoRef={videoRef} />
                <ObjectOverlay objects={objects} />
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