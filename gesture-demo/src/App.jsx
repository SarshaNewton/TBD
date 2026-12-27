import { BrowserRouter,Routes,Route,  } from 'react-router';
import Vocab from './pages/VocabPage';
import Home from './pages/HomePage';
import Camera from './pages/CameraPage'
import WordMap from './pages/WordMapPage';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Home/>}/>
                <Route path='/vocab' element={<Vocab/>}/>
                <Route path='/camera' element={<Camera/>}/>
                <Route path='/wordmap' element={<WordMap/>}/>
            </Routes>

        </BrowserRouter>
    )
}

export default App;
