import { useEffect, useState } from 'react';
import {useLocation} from 'react-router'

const WordMap = (route) => {
    const [word, setWord] = useState('');
    const location = useLocation();
    // const {name} = location.state
    console.log(location)
    // setWord(name);
    useEffect(() => {
        setWord(location.state.name);
    },[location]);

    return <div>
        <h1>Welcome</h1>
        <div style={{width: '100px', borderRadius: '10px', background: 'white'}}>{word}</div>
    </div>
};

export default WordMap;