import { useState } from 'react';
import { useNavigate } from "react-router";

import cameraImg from '../assets/icons/camera-icon.png';
import ribbonImg from '../assets/icons/ribbon-icon.png';


const Home = () => {

    // States
    const [speaking, setSpeaking] = useState('English');
    const [learning, setLearning] = useState('Spanish');
    const [isCamBtnClicked, setCamBtnClicked] = useState(false);
    const [isVocabBtnClicked, setVocabBtnClicked] = useState(false);
    const languages = ['English','Spanish', 'Dutch', 'Chinese'];

    // Styles
    const vocabCommon = {
        display: 'inline-block',
        height: '100px',
        verticalAlign: 'top' 
    }

    const styles = {
        section : {
            marginTop : '30px',
            marginBottom : '30px'
        },
        cameraButtonStyle : {
            border: '50%',
            borderRadius: '50%',
            borderWidth: '0px',
            height: '150px',
            width: '150px',
            background: isCamBtnClicked ? 'grey' : 'white'
        },
        spine : {
            ...vocabCommon,
            borderTopLeftRadius: '10px',
            borderBottomLeftRadius: '10px',
            background: '#4A0025',
            width: '30px',
        },
        vocabButtonStyle : {
            ...vocabCommon,
            borderTopRightRadius: '10px',
            borderBottomRightRadius: '10px',
            background: '#660033',
            width: '300px',
            position: 'relative',
        },
        vocabHighlightTextStyle : {
            marginBottom: '5px',
            marginTop: '5px',
            textAlign: 'left', 
            color : 'white',
            marginLeft: '20px',
            opacity : '75%',
            fontSize: 18
        },
        vocabMainTextStyle : {
            textAlign: 'left', 
            color : 'white',
            marginLeft: '20px',
            fontSize: 23
        }

    }


    // Navigation
    const nav = useNavigate()

    // Handle Events
    const handleCamMouseDown = (e) => {
        setCamBtnClicked(!isCamBtnClicked);
    }

    const handleCamMouseUp = (e) => {
        setCamBtnClicked(!isCamBtnClicked);
    }

    const handleVocabMouseDown = (e) => {
        console.log("vocab down");
        setVocabBtnClicked(!isVocabBtnClicked);
    }

    const handleVocabMouseUp = (e) => {
        console.log("vocab up");
        setVocabBtnClicked(!isVocabBtnClicked);
    }

    return (
        <div>
            <h1 id="welcome">
                What do you want to learn today?
            </h1>

            <div style={styles.section}>
                <div >
                <label>I speak: </label>
                <select name="speaking-dropdown" id="speaking-dropdown" value={speaking}
                    onChange={(e) => setSpeaking(e.target.value)}>
                        {languages.map(language => <option key={language} value={language}>{language}</option>)}
                </select>
                </div>

                <div>
                <label>I am learning: </label>
                <select name="learning-dropdown" id="learning-dropdown" value={learning}
                    onChange={(e) => setLearning(e.target.value)}>
                        {languages.map(language => <option key={language} value={language}>{language}</option>)}
                </select>
                </div>
            </div>

            <div style={styles.section}>      
                <button onMouseDown={handleCamMouseDown}
                        onMouseUp={handleCamMouseUp}
                        style={styles.cameraButtonStyle}
                        onClick={() => nav('/camera')}>
                            <img style={{width:'75%'}} src={cameraImg}/>
                </button>
                <p>Open Camera</p>
                 
            </div>

            <div style={{...styles.section, opacity: isVocabBtnClicked ? '0.75' : '1'}}
                onMouseDown={handleVocabMouseDown}
                onMouseUp={handleVocabMouseUp}
                onClick={() => nav('/vocab')}>
                <div style={styles.spine}></div>
                <div style={styles.vocabButtonStyle}> 
                    <img style={{position: 'absolute', width:'30px', right: '10%'}} src={ribbonImg}/>
                    <p style={styles.vocabHighlightTextStyle}>MY</p>
                    <p style={styles.vocabMainTextStyle}><b>Vocabulary Book</b></p>
                    <p style={styles.vocabHighlightTextStyle}>5 Words in Spanish</p>
                </div>     
            </div>
        </div>
    );
    
};

export default Home;