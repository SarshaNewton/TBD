import {useCamera} from "../hooks/useCamera";
import CameraFeed from "../components/CameraFeed";

export default function CameraPage() {
    const{ videoRef, isActive, setIsActive, error } = useCamera();

    return (
        <main>
            <h1>Camera Page</h1>
            <button onClick={() => setIsActive(!isActive)}>
                {isActive ? 'Stop Camera' : 'Start Camera'}
            </button>

            {error && <p>{error}</p>}

            <CameraFeed videoRef={videoRef} />
        </main>
    )
}