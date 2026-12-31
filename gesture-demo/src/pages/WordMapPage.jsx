import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
    BaseEdge,
    ReactFlow,
    useNodesState,
    Handle,
    Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { BlurredRoom } from '../components/Photo';
import ScreenNav from '../components/ScreenNav';
import { getWordMap } from '../data/wordMaps';
import { canSpeak, speak, stopSpeaking, useSpeaking } from '../state/speech';
import { useStudy } from '../state/study';
import speakerIcon from '../assets/icons/listen.svg';
import saveIcon from '../assets/icons/save.svg';
import savedIcon from '../assets/icons/saved.svg';
import ringOuter from '../assets/icons/speaking-ring-outer.svg';
import ringInner from '../assets/icons/speaking-ring-inner.svg';
import '../styles/WordMapPage.css';

////// Start Customized Node Types for React Flow
// The lines run from center to center and disappear behind the words
const CenterHandle = ({ type }) => (
    <Handle type={type} position={Position.Top} className="word-handle" isConnectable={false} />
);

// Words of 10 letters or more do not fit in the circle at the normal size
const isLong = (text) => text.split(' ').some((part) => part.length > 9);

const SoundButton = ({ word }) => {
    const speaking = useSpeaking();
    if (!canSpeak(word)) return null;

    return (
        <button
            type="button"
            className={`word-button nodrag nopan ${speaking === word ? 'word-button--on' : ''}`}
            aria-label={`Listen to ${word}`}
            onClick={(event) => {
                event.stopPropagation(); // only play, do not open the word
                speak(word);
            }}
        >
            <img className="word-button__speaker" src={speakerIcon} alt="" />
        </button>
    );
};

// Adds the word to the vocabulary, or removes it again
const SaveButton = ({ word, translation }) => {
    const { saved, toggleSaved } = useStudy();
    const isSaved = saved.some((item) => item.word === word);

    return (
        <button
            type="button"
            className={`word-button nodrag nopan ${isSaved ? 'word-button--on' : ''}`}
            aria-label={`Save ${word}`}
            aria-pressed={isSaved}
            onClick={(event) => {
                event.stopPropagation(); // only save, do not open the word
                toggleSaved({ word, translation });
            }}
        >
            <img src={isSaved ? savedIcon : saveIcon} alt="" />
        </button>
    );
};

const WordButtons = ({ data }) => (
    <div className="word-buttons">
        <SoundButton word={data.word} />
        <SaveButton word={data.word} translation={data.translation} />
    </div>
);

const CenterNode = ({ data }) => {
    const speaking = useSpeaking();

    return (
        <div className="center-word">
            {data.audio && <>
                <img className="center-word__ring" src={ringOuter} alt="" />
                <img className="center-word__ring" src={ringInner} alt="" />
            </>}
            <div className="center-word__circle">
                <span className={`bold ${isLong(data.word) ? 'text-20' : 'text-24'}`}>{data.word}</span>
                <span className="text-15 muted">{data.translation}</span>
                <WordButtons data={data} />
            </div>
            {data.audio && speaking === data.word && (
                <span className="center-word__playing text-13 semibold">
                    <span className="center-word__waveform">
                        {[6, 12, 9, 14, 7].map((height, i) => <span key={i} style={{ height }} />)}
                    </span>
                    Playing
                </span>
            )}
            <CenterHandle type="source" />
        </div>
    );
};

const WordNode = ({ data, selected }) => (
    <div
        className={`word ${data.opens ? 'word--opens' : ''} ${data.back ? 'word--back' : ''} ${selected ? 'word--selected' : ''}`}
        style={data.enter}
    >
        <div className="word__body">
            <div className="word__pill">
                <span className={`bold ${data.back ? 'text-15' : 'text-17'}`} style={{ color: data.color }}>{data.word}</span>
                <span className="text-13 muted">{data.translation}</span>
            </div>
            <WordButtons data={data} />
        </div>
        <CenterHandle type="target" />
    </div>
);

// A straight line that starts at the edge of the circle, or of its rings in audio mode
const WordLine = ({ sourceX, sourceY, targetX, targetY, data }) => {
    const part = data.radius / Math.hypot(targetX - sourceX, targetY - sourceY);
    const startX = sourceX + (targetX - sourceX) * part;
    const startY = sourceY + (targetY - sourceY) * part;

    return <BaseEdge path={`M ${startX},${startY} L ${targetX},${targetY}`} pathLength={1} />;
};

const nodeTypes = { center: CenterNode, word: WordNode };
const edgeTypes = { line: WordLine };
////// End Customized Node Types for React Flow

const createNodes = (map, audio) => [
    {
        id: 'center',
        type: 'center',
        data: { word: map.word, translation: map.translation, audio },
        position: { x: map.center[0], y: map.center[1] },
        deletable: false,
        zIndex: 1, // the words slide out from behind the circle
    },
    ...map.words.map((item, i) => ({
        id: `word-${i}`,
        type: 'word',
        data: {
            ...item,
            // The words glide out of the circle, all at the same time
            enter: {
                '--from-x': `${map.center[0] - item.at[0]}px`,
                '--from-y': `${map.center[1] - item.at[1]}px`,
            },
        },
        position: { x: item.at[0], y: item.at[1] },
        deletable: false,
    })),
];

const createEdges = (map, audio, selectedId) => map.words.map((item, i) => ({
    id: `edge-${i}`,
    source: 'center',
    target: `word-${i}`,
    type: 'line',
    data: { radius: audio ? 102 : 69 },
    // Figma only colors the line to "sentarse"
    className: `word-line ${item.opens === 'sit' || selectedId === `word-${i}` ? 'word-line--brand' : ''}`,
}));

// Positions are drawn on a 430 x 932 frame. Scale and move them so the words
// (235 to 845 high, middle 540) fit below the title on any phone.
const fitToScreen = ({ width, height }) => {
    const titleBottom = 160;
    const zoom = Math.min(width / 430, (height - titleBottom - 10) / 610);
    const middle = Math.max(height * 540 / 932, titleBottom + 305 * zoom);

    return { x: width / 2 - 215 * zoom, y: middle - 540 * zoom, zoom };
};

const openDuration = 280; // same as word-open in WordMap.css

const WordMapCanvas = ({ map, audio }) => {
    const nav = useNavigate();
    const [nodes, , onNodesChange] = useNodesState(createNodes(map, audio));
    const [opening, setOpening] = useState(null); // the tapped word on its way to the middle
    const [selectedId, setSelectedId] = useState(null);
    const center = nodes[0];
    const containerRef = useRef(null);
    const flowRef = useRef(null);

    const fit = useCallback(() => {
        if (!containerRef.current || !flowRef.current) return;
        flowRef.current.setViewport(fitToScreen(containerRef.current.getBoundingClientRect()));
    }, []);

    useEffect(() => {
        const observer = new ResizeObserver(fit);
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [fit]);

    // In audio mode you hear the word in the middle when its map opens
    useEffect(() => {
        if (!audio) return;
        let open = true;
        queueMicrotask(() => { if (open) speak(map.word); });
        return () => { open = false; };
    }, [audio, map.word]);

    useEffect(() => stopSpeaking, []);

    // First the tapped word glides to the middle, then its own map opens there
    useEffect(() => {
        if (!opening) return;
        const { opens, back } = opening.data;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const timer = setTimeout(() => {
            if (back) nav(-1);
            else nav('/wordmap', {
                state: { name: opens, from: { word: map.word, translation: map.translation } },
            });
        }, still ? 0 : openDuration);
        return () => clearTimeout(timer);
    }, [opening, nav, map.word, map.translation]);

    const handleNodeClick = (event, node) => {
        if (node.id === 'center' || opening) return;
        if (node.data.opens || node.data.back) {
            setOpening(node);
            return;
        }

        // Tap a word to highlight it, tap it again to undo that
        const selected = node.id === selectedId;
        setSelectedId(selected ? null : node.id);
        // Words that open a map are spoken there
        if (audio && !selected) speak(node.data.word);
    };

    return (
        <div
            className={`word-map__canvas ${selectedId ? 'word-map__canvas--focus' : ''} ${opening ? 'word-map__canvas--opening' : ''}`}
            ref={containerRef}
            style={opening && {
                '--to-x': `${center.position.x - opening.position.x}px`,
                '--to-y': `${center.position.y - opening.position.y}px`,
            }}
        >
            <ReactFlow
                nodes={nodes.map((node) => ({
                    ...node,
                    selected: node.id === selectedId,
                    className: node.id === opening?.id ? 'word-opening' : '',
                }))}
                edges={createEdges(map, audio, selectedId)}
                onNodesChange={onNodesChange}
                onNodeClick={handleNodeClick}
                onPaneClick={() => setSelectedId(null)}
                elementsSelectable={false} // handleNodeClick does this, React Flow cannot undo it
                onInit={(flow) => { flowRef.current = flow; fit(); }}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                nodeOrigin={[0.5, 0.5]}
                minZoom={0.3}
                nodeDragThreshold={10} // a finger moves a little during a tap
                paneDragThreshold={10}
                attributionPosition="bottom-right"
            />
        </div>
    );
};

const WordMap = () => {
    const location = useLocation();
    const { outputMode } = useStudy();

    const name = location.state?.name ?? 'chair';
    const map = getWordMap(name, location.state?.from);
    const audio = outputMode === 'audio';
    const hint = audio ? 'Tap a word to hear it and explore more' : 'Tap a word to explore more';
    const subtitle = map.subtitle ?? (map.words.length ? hint : null);

    return (
        <main className="fullscreen word-map">
            <BlurredRoom blur={30} veil="#ffffff9e" />
            <WordMapCanvas key={name} map={map} audio={audio} />

            <ScreenNav />
            <header className="word-map__header">
                <h1 className="text-28 bold">{map.title ?? 'Word map'}</h1>
                {subtitle && <p className="text-15 muted">{subtitle}</p>}
            </header>
        </main>
    );
};

export default WordMap;
