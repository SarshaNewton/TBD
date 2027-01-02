import ring1 from '../assets/icons/ring1.svg';
import ring2 from '../assets/icons/ring2.svg';
import ring3 from '../assets/icons/ring3.svg';
import '../styles/AnswerPage.css';

// Parts of the speech output screen in Figma, shared by the spoken answer and Listen and repeat

const bars = [10, 18, 28, 16, 34, 24, 40, 22, 30, 14, 26, 38, 20, 32, 12, 24, 36, 18, 28, 10, 16, 22, 12, 8];

export const SpeechRings = ({ icon, active = false }) => (
    <div className={`answer__rings ${active ? 'answer__rings--active' : ''}`}>
        <img src={ring3} alt="" />
        <img src={ring2} alt="" />
        <img src={ring1} alt="" />
        <span><img src={icon} alt="" /></span>
    </div>
);

// progress goes from 0 to 1
export const Waveform = ({ progress }) => (
    <div className="answer__waveform" aria-hidden="true">
        {bars.map((height, i) => (
            <span key={i} className={i < Math.round(progress * bars.length) ? '' : 'upcoming'} style={{ height }} />
        ))}
    </div>
);
