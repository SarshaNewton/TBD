export default function HandOverlay({ handLandmarks }) {
    if (!handLandmarks) return null

    return (
        <div className="hand-overlay">
            {handLandmarks.map((handLandmark, index) => (
                <div
                    key={index}
                    className="hand-landmark"
                    style={{
                        left: `${handLandmark.x * 100}%`,
                        top: `${handLandmark.y * 100}%`
                    }}
                />
            ))}
        </div>
    )
}