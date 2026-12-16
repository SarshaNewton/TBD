import { BrowserRouter,Routes,Route,  } from 'react-router-dom';
import Vocab from './pages/Vocab';
import Home from './pages/Home';
import  Camera from './pages/Camera'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Home/>}/>
                <Route path='/vocab' element={<Vocab/>}/>
                <Route path='/camera' element={<Camera/>}/>
            </Routes>

        </BrowserRouter>
    )
}

export default App;
