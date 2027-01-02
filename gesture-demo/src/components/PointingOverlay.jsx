import { pointingEntry } from "../services/gestureService.js"

export default function PointingOverlay({ ray, target }) {
    if (!ray) return null

    const intersection = target
    ? pointingEntry(ray, target)
    : 1

    const entry = Number.isFinite(intersection)
        ? intersection
        : 1

    const endX = ray.x + (ray.endX - ray.x) * entry
    const endY = ray.y + (ray.endY - ray.y) * entry

    return (
        <>
            {entry * Math.hypot(ray.endX - ray.x, ray.endY - ray.y) > 0.005 && <svg
                className="camera__line"
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
            >
                <line
                    x1={ray.x * 1000}
                    y1={ray.y * 1000}
                    x2={endX * 1000}
                    y2={endY * 1000}
                    stroke="white"
                    strokeWidth="5"
                    strokeDasharray="1 18"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.9"
                />
            </svg>}

            <span
                className="fingertip"
                style={{
                    left: `${ray.x * 100}%`,
                    top: `${ray.y * 100}%`
                }}
            />
        </>
    )
}