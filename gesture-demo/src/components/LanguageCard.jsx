import { languages } from '../data/languages';
import { useStudy } from '../state/study';
import './LanguageCard.css';

const toLearn = languages.map(({ name }) => name);
const toSpeak = ['English', ...toLearn];

const LanguageRow = ({ id, label, value, options, onChange }) => (
    <div className="language-row">
        <label className="language-row__label" htmlFor={id}>{label}</label>
        <span className="language-row__value" aria-hidden="true">
            {value}
            <span className="language-row__chevron">›</span>
        </span>
        <select name={id} id={id} value={value}
            onChange={(e) => onChange(e.target.value)}>
                {options.map(language => <option key={language} value={language}>{language}</option>)}
        </select>
    </div>
);

// The "I speak / I am learning" pair, shared by Home and Profile.
const LanguageCard = ({ darkLabels = false }) => {
    const { speaking, setSpeaking, learning, setLearning } = useStudy();

    return (
        <div className={`language-card ${darkLabels ? 'language-card--dark-labels' : ''}`}>
            <LanguageRow id="speaking-dropdown" label="I speak"
                value={speaking} options={toSpeak} onChange={setSpeaking} />
            <LanguageRow id="learning-dropdown" label="I am learning"
                value={learning} options={toLearn} onChange={setLearning} />
        </div>
    );
};

export default LanguageCard;
