export default function ObjectOverlay({ objects, targetObject, onSelect }) {
    return (
        <div className="object-overlay">
            {objects.map((object, index) => (
                <div 
                    key={index} 
                    className={
                        object === targetObject
                            ? 'bounding-box targeted'
                            : 'bounding-box'
                    }
                    type="button"
                    onClick={() => onSelect(object)}
                    style={{
                        left: `${object.x * 100}%`,
                        top: `${object.y * 100}%`,
                        width: `${object.width * 100}%`,
                        height: `${object.height * 100}%`
                    }}
                >
                    {object.name}
                </div>
            ))}
        </div>
    )
}