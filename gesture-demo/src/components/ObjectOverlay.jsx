// Clip path that covers everything except a rounded box around the object.
function aroundObject({ x, y, width, height }) {
    const radius = 28
    const corners = [[x, y, 180], [x + width, y, 270], [x + width, y + height, 0], [x, y + height, 90]]

    const points = corners.flatMap(([cx, cy, start], i) => {
        const inwardX = i === 0 || i === 3 ? 1 : -1
        const inwardY = i < 2 ? 1 : -1

        return [0, 22.5, 45, 67.5, 90].map(step => {
            const angle = (start + step) * Math.PI / 180
            const dx = radius * (inwardX + Math.cos(angle))
            const dy = radius * (inwardY + Math.sin(angle))
            return `calc(${cx * 100}% + ${dx.toFixed(1)}px) calc(${cy * 100}% + ${dy.toFixed(1)}px)`
        })
    })

    return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${points.join(', ')}, ${points[0]}, 0 0)`
}

// Boxes around the detected objects. Everything around the focused object is blurred.
// Taps are handled by the camera page, because boxes can overlap.
export default function ObjectOverlay({ objects, focusedObject, selectedObject, translation, isSelected }) {
    // Match the selected object across detection frames
    const selectedMatch = selectedObject
        ? objects
            .filter(object => object.name === selectedObject.name)
            .sort((a, b) => {
                const distanceA = Math.hypot(
                    a.x - selectedObject.x,
                    a.y - selectedObject.y
                )

                const distanceB = Math.hypot(
                    b.x - selectedObject.x,
                    b.y - selectedObject.y
                )

                return distanceA - distanceB
            })[0]
        : null

    // Keep showing the selected object when the detection loses it for a moment
    const displayObjects = selectedObject && !selectedMatch ? [...objects, selectedObject] : objects
    const focused = selectedObject ? selectedMatch ?? selectedObject : focusedObject

    return (
        <>
            {focused && <div className="camera__blur" style={{ clipPath: aroundObject(focused) }} />}

            {displayObjects.map((object, index) => (
                <div
                    key={index}
                    className={`detection ${object === focused ? 'detection--focused' : ''} ${object === focused && selectedObject ? 'detection--pinched' : ''}`}
                    style={{
                        left: `${object.x * 100}%`,
                        top: `${object.y * 100}%`,
                        width: `${object.width * 100}%`,
                        height: `${object.height * 100}%`,
                    }}
                >
                    <span className="detection__label text-15">
                        <span className="detection__name bold">{object.name}</span>
                        {object === focused && (
                            <span className="muted">{translation ?? (isSelected ? 'selected' : 'detected')}</span>
                        )}
                    </span>
                </div>
            ))}
        </>
    )
}
