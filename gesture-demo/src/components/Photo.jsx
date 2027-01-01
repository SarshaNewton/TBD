import illustrations from '../data/illustrations.json';
import room from '../assets/room.png';
import wordMapIcon from '../assets/icons/word-map.svg';
import './Photo.css';

// Part of the example photo, a color swatch for colors, an illustration of the
// word, or a plain tile with "children" (or an icon) for words you cannot picture.
export const Photo = ({ word, crop, color, className = '', children }) => {
    if (!crop && !color && illustrations[word]) return (
        <span className={`photo photo--illustration ${className}`}>
            <img src={`/illustrations/${illustrations[word]}.svg`} alt="" />
        </span>
    );
    if (!crop && !color) return (
        <span className={`photo photo--empty ${className}`}>{children || <img src={wordMapIcon} alt="" />}</span>
    );
    if (!crop) return <span className={`photo ${className}`} style={{ background: color }} />;

    const { focus: [x, y], zoom } = crop;

    return (
        <span className={`photo ${className}`}>
            <img src={room} alt="" style={{
                width: `${zoom}%`,
                transform: `translate(${-x * 100}%, ${-y * 100}%)`,
            }} />
        </span>
    );
};

// The same photo, blurred, as the background of a full screen.
export const BlurredRoom = ({ blur, veil }) => (
    <div className="blurred-room" aria-hidden="true">
        <img src={room} alt="" style={{ filter: `blur(${blur}px)` }} />
        <span style={{ background: veil }} />
    </div>
);
