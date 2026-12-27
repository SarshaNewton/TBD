import { useEffect, useState, useCallback,useMemo } from 'react';
import React from 'react';
import ReactDOM from 'react-dom';
import {useLocation} from 'react-router';
import word_associations from '../data/word_associations.json';
import translations from '../data/translations.json'
import {
  ReactFlow,
    useNodesState,
    useEdgesState,
  Background,
  Controls,
  Handle,
  Position

} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import './styles/WordMapPage.css'




const width = 400;
const height = 500;

const WordMap = () => {

    ////// START Setup states
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [isTranslateScreen, setTranslateScreen] = useState(false);
    const [handleKey, setHandleKey] = useState(0);
    const [id, setId] = useState(0);
    const [main, setMain] = useState('Welcome');
    const [tagline, setTagline] = useState('Select a word to learn more.');
    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge(params, eds)),
        [],
    );
    const [word, setWord] = useState('');
    const [wordTranslation, setWordTranslation] = useState('');
    const [language, setLanguage] = useState('en');
    const [translatedLanguage, setTranslatedLanguage] = useState('es')
    const [associations, setAssociations] = useState([]);
    const [associationsTranslation, setAssociationsTranslations] = useState([]);
    const location = useLocation();

    useMemo(() => {
        setWord(location.state.name);
        setAssociations(word_associations[language][location.state.name]);
        setWordTranslation(translations[location.state.name]);
        setAssociationsTranslations(word_associations[translatedLanguage][translations[location.state.name]]);
    },[word, location]);

    ////// END Setup states

    ////// Start Customized Node Type for React Flow
    const TranslationNode = ({data}) => {
        const [pointerDownStyle, setPointerDownStyle] = useState('node ' + data.className);
        const handlePointerDown = () => {
            console.log("down");
            setMain(data.translatedWord);
            setTagline(data.word);
            setPointerDownStyle('node ' + data.className + ' outline' + ' mouse-down');
        };
        const handleClick = () => {
            setTranslateScreen(true);
        };
        return (<div className={pointerDownStyle} 
                    onPointerDown={handlePointerDown} 
                    onClick={handleClick} >
            <div className='label-container'>
                <label className='translated-word'>{data.translatedWord}</label> 
                <label className='word'>{data.word}</label>
                {data.handlers && data.handlers.map(handle =>
                    <Handle 
                    key={handle.key}
                    type={handle.type} 
                    position={handle.position} 
                    className='translation-display-handle'
                    style={handle.style}/>
                )}
            </div>
        </div>);
    };

    const nodeTypes = useMemo(() => ( 
        {
            'translate': TranslationNode
        }
    ),[],);
    ////// End Customized Node Type for React Flow


    ////// Start Initialize Nodes Functions
    const createNodeObject = (word, translatedWord, position, className, handlers = undefined) => {
        return {
            id: word,
            type: 'translate',
            data: { 
                className: className,
                word: word, 
                translatedWord: translatedWord,
                handlers: handlers
            },
            position: position,
            deletable: false
        }
    }

    const createHandlerObj = (type, position, key, style = {}) => {
        return {
            type: type,
            position: position,
            style: style,
            key: key
        };
    }

    const initializeNodes = (word) => {
        let nodes = [];
        let targetHandlers = [
            createHandlerObj('source', Position.Bottom, handleKey + ''),
        ]
        setHandleKey(handleKey+3);
        nodes.push(createNodeObject(word, wordTranslation, {x: 250, y: 150}, 'main-word' ,targetHandlers));
        setId(id + 1);


        const position = [[100,325],[180, 500],[350,400]]

        for (const i in associations) {
            nodes.push(createNodeObject(
                associations[i], 
                associationsTranslation[i],
                {x: position[i][0], y: position[i][1]},
                'associate-word',
                [createHandlerObj('target', Position.Top, handleKey + '')]
            ));
            setId(id + 1);
            setHandleKey(handleKey+1);
        }
        return nodes;
    };

    const initializeEdges = (word) => {
        let edges = [];
        for (const i in associations) {
            edges.push({
                id: word + "->" + associations[i],
                source: word,
                target: associations[i],
                type: 'default'
            })
        }
        return edges;
    };

    useEffect(() => {
        setNodes(initializeNodes(word));
        setEdges(initializeEdges(word));
    },[]);

    ////// END Initialize Node Functions
    
    
    // Handler(s)
    const handleWordScreenOnClick = () => {
        setTranslateScreen(false);
    }


    return (<div>
        <h2>Tap a word to learn more.</h2>
        <div >
           <div style={{ height: height+'px', width: width+'px', textAlign: 'center', background: 'whitesmoke' }}>
                {isTranslateScreen ? 
                <div style={{ height: height+'px', width: width+'px'}} onClick={handleWordScreenOnClick}> 
                <p>{main}</p><p>{tagline}</p> 
                </div>
                :
                <ReactFlow  
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    attributionPosition="top-right"
                    fitView
                    nodeTypes={nodeTypes}
                >
                    <Background/>
                </ReactFlow>}
            </div>
        </div>
        

    </div>)
};

export default WordMap;
