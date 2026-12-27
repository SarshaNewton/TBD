export default function CameraFeed({ videoRef }) {
    return (
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
        />
    );
}