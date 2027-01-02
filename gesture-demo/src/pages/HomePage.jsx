import { useNavigate } from 'react-router';

import HomeView from '../components/HomeView';
import ScreenNav from '../components/ScreenNav';

const Home = ({ onOpenCamera }) => {
    const nav = useNavigate();

    const openCamera = (objectIndex) => {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) onOpenCamera(objectIndex);
        nav('/camera');
    };

    return (
        <main className="home-page">
            <ScreenNav back={false} />
            <HomeView
                onCamera={openCamera}
                onBook={() => nav('/vocab')}
            />
        </main>
    );
};

export default Home;
