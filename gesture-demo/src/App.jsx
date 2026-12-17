import { BrowserRouter,Routes,Route,  } from 'react-router';
import Vocab from './pages/Vocab';
import Home from './pages/Home';
import  Camera from './pages/Camera'
import WordMap from './pages/WordMap';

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
