import { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import StudyProvider from './state/StudyProvider';
import Splash from './pages/SplashPage';
import Home from './pages/HomePage';
import Camera from './pages/CameraPage';
import Answer from './pages/AnswerPage';
import WordMap from './pages/WordMapPage';
import Vocab from './pages/VocabPage';
import Practice from './pages/PracticePage';
import Flashcards from './pages/FlashcardsPage';
import WordsInContext from './pages/WordsInContextPage';
import ListenRepeat from './pages/ListenRepeatPage';
import Profile from './pages/ProfilePage';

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
                    <Route path='/practice/listen' element={<ListenRepeat/>}/>
                    <Route path='/profile' element={<Profile/>}/>
                </Routes>
            </BrowserRouter>
        </StudyProvider>
    )
}

export default App;
