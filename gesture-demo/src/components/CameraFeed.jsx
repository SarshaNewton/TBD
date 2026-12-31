export default function CameraFeed({ videoRef, ...props }) {
    return (
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            {...props}
        />
    );
}
