import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import StudyProvider from './state/StudyProvider';
import Splash from './pages/Splash';
import Home from './pages/Home';
import Camera from './pages/Camera';
import Answer from './pages/Answer';
import WordMap from './pages/WordMap';
import Vocab from './pages/Vocab';
import Practice from './pages/Practice';
import Flashcards from './pages/Flashcards';
import WordsInContext from './pages/WordsInContext';
import Profile from './pages/Profile';

function App() {
    // Only when the app is opened on the home screen; it fades out by itself
    const [showSplash] = useState(() => window.location.pathname === '/');

    return (
        <StudyProvider>
            {showSplash && <Splash/>}
            {/* Switch screens right away. As a (low priority) transition, the switch
                can wait forever behind the camera's detection loop */}
            <BrowserRouter useTransitions={false}>
                <Routes>
                    <Route path='/' element={<Home/>}/>
                    <Route path='/camera' element={<Camera/>}/>
                    <Route path='/answer' element={<Answer/>}/>
                    <Route path='/wordmap' element={<WordMap/>}/>
                    <Route path='/vocab' element={<Vocab/>}/>
                    <Route path='/practice' element={<Practice/>}/>
                    <Route path='/practice/flashcards' element={<Flashcards/>}/>
                    <Route path='/practice/context' element={<WordsInContext/>}/>
                    <Route path='/profile' element={<Profile/>}/>
                </Routes>
            </BrowserRouter>
        </StudyProvider>
    )
}

export default App;
