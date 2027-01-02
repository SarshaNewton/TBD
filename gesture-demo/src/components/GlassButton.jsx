import backIcon from '../assets/icons/back.svg';
import profileIcon from '../assets/icons/profile.svg';
import './GlassButton.css';

const variants = {
    back: { icon: backIcon, label: 'Back' },
    profile: { icon: profileIcon, label: 'Profile' },
};

// Round buttons at the top of a screen: solid white to go back, glass for the profile.
const GlassButton = ({ variant, onClick }) => {
    const { icon, label } = variants[variant];

    return (
        <button
            type="button"
            className={`glass-button glass-button--${variant}`}
            aria-label={label}
            onClick={onClick}
        >
            <img src={icon} alt="" />
        </button>
    );
};

export default GlassButton;
