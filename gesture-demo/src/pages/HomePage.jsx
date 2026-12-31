import { useNavigate } from "react-router";

import LanguageCard from '../components/LanguageCard';
import ScreenNav from '../components/ScreenNav';
import cameraIcon from '../assets/icons/camera.svg';
import '../styles/HomePage.css';

const Home = () => {

    // Navigation
    const nav = useNavigate()

    return (
        <main className="home">
            <ScreenNav back={false} />

            <h1 id="welcome" className="home__title">
                What do you want<br />to learn today?
            </h1>

            <LanguageCard />

            <div className="camera-link">
                <button type="button" className="camera-button"
                    aria-labelledby="open-camera" onClick={() => nav('/camera')}>
                    <span className="camera-button__inner">
                        <img src={cameraIcon} alt="" />
                    </span>
                </button>
                <p id="open-camera">Open camera</p>
            </div>

            <button type="button" className="book" onClick={() => nav('/vocab')}>
                <span className="book__page book__page--back" />
                <span className="book__page book__page--front" />
                <span className="book__cover">
                    <span className="book__spine" />
                    <span className="book__text">
                        <span className="book__label">MY</span>
                        <span className="book__title">Vocabulary book</span>
                    </span>
                    <span className="book__chevron" aria-hidden="true">›</span>
                </span>
            </button>
        </main>
    );

};

export default Home;
