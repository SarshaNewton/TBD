import Flag from './Flag';
import './LanguageButton.css';

// The language you are learning, at the top left of Home. Opens and closes the panel.
const LanguageButton = ({ language, open, onClick }) => (
    <button type="button" className="language-button" onClick={onClick}
        aria-label={`Language you are learning: ${language.name}`} aria-expanded={open}>
        <Flag src={language.flag} />
        {language.name}
    </button>
);

export default LanguageButton;
