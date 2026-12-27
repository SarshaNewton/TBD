export default function ObjectOverlay({ objects }) {
    return (
        <div className="object-overlay">
            {objects.map((object, index) => (
                <div 
                    key={index} 
                    className="bounding-box" 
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