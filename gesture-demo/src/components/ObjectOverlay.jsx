export default function ObjectOverlay({
    objects,
    targetObject,
    selectedObject,
    onSelect,
    translation
}) {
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

    return (
        <div className="object-overlay">
            {objects.map((object, index) => {
                const isSelected = object === selectedMatch
                const isTargeted = object === targetObject

                return (
                    <div
                        key={index}
                        className={
                            isSelected
                                ? 'bounding-box selected'
                                : isTargeted && !selectedObject
                                    ? 'bounding-box targeted'
                                    : 'bounding-box'
                        }
                        onClick={() => onSelect(object)}
                        style={{
                            left: `${object.x * 100}%`,
                            top: `${object.y * 100}%`,
                            width: `${object.width * 100}%`,
                            height: `${object.height * 100}%`
                        }}
                    >
                        <span>
                            {object.name}

                            {object === targetObject && translation && (
                                <strong> · {translation}</strong>
                            )}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}