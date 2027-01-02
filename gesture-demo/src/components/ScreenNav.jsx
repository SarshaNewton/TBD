import { useNavigate } from 'react-router';

import GlassButton from './GlassButton';

// Back and profile buttons at the top of a screen.
const ScreenNav = ({ back = true, profile = true }) => {
    const nav = useNavigate();

    // Opened directly by its address: there is nothing to go back to, so go home
    const goBack = () => window.history.state?.idx > 0 ? nav(-1) : nav('/');

    return (
        <>
            {back && <GlassButton variant="back" onClick={goBack} />}
            {profile && <GlassButton variant="profile" onClick={() => nav('/profile')} />}
        </>
    );
};

export default ScreenNav;
