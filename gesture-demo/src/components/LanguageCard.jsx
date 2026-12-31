import { useStudy } from '../state/study';
import './LanguageCard.css';

const languages = ['English','Spanish', 'Dutch', 'Chinese'];

const LanguageRow = ({ id, label, value, onChange }) => (
    <div className="language-row">
        <label className="language-row__label" htmlFor={id}>{label}</label>
        <span className="language-row__value" aria-hidden="true">
            {value}
            <span className="language-row__chevron">›</span>
        </span>
        <select name={id} id={id} value={value}
            onChange={(e) => onChange(e.target.value)}>
                {languages.map(language => <option key={language} value={language}>{language}</option>)}
        </select>
    </div>
);

// The "I speak / I am learning" pair, shared by Home and Profile.
const LanguageCard = ({ darkLabels = false }) => {
    const { speaking, setSpeaking, learning, setLearning } = useStudy();

    return (
        <div className={`language-card ${darkLabels ? 'language-card--dark-labels' : ''}`}>
            <LanguageRow id="speaking-dropdown" label="I speak"
                value={speaking} onChange={setSpeaking} />
            <LanguageRow id="learning-dropdown" label="I am learning"
                value={learning} onChange={setLearning} />
        </div>
    );
};

export default LanguageCard;
