import { useState } from 'react';

import LanguageCard from '../components/LanguageCard';
import ScreenNav from '../components/ScreenNav';
import { useStudy } from '../state/study';
import '../styles/ProfilePage.css';

const Segmented = ({ label, options, value, onChange }) => (
    <div className="segmented text-15 semibold" role="group" aria-label={label}>
        {options.map(option => (
            <button key={option.value} type="button" aria-pressed={value === option.value}
                onClick={() => onChange(option.value)}>
                {option.label}
            </button>
        ))}
    </div>
);

const SettingTitle = ({ children }) => (
    <div className="setting-title">
        <h3 className="text-17 semibold">{children}</h3>
        <span className="setting-title__tag text-12 semibold">Researcher</span>
    </div>
);

const NumberField = ({ label, ...props }) => (
    <label className="participant__field text-15">
        {label}
        <input className="semibold" name={label.toLowerCase()} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3}
            autoComplete="off" required
            onInput={event => { event.target.value = event.target.value.replace(/[^0-9]/g, ''); }} {...props} />
    </label>
);

const ParticipantCard = () => {
    const { learning, participant, setParticipant } = useStudy();
    const [editing, setEditing] = useState(false);

    const save = (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setParticipant({
            number: form.get('participant').padStart(2, '0'),
            session: form.get('session'),
        });
        setEditing(false);
    };

    return (
        <section className="participant card">
            <span className="participant__avatar text-17 bold">P{participant.number}</span>
            {editing ? (
                <form className="participant__form" onSubmit={save}>
                    <div className="participant__text">
                        <NumberField label="Participant" defaultValue={participant.number} autoFocus
                            onFocus={event => event.target.select()} />
                        <NumberField label="Session" defaultValue={participant.session}
                            onFocus={event => event.target.select()} />
                    </div>
                    <button key="done" type="submit" className="participant__edit text-15 semibold brand">Done</button>
                </form>
            ) : (
                <>
                    <div className="participant__text">
                        <p className="text-18 semibold">Participant {participant.number}</p>
                        <p className="text-14 muted">Session {participant.session} · {learning}</p>
                    </div>
                    <button key="edit" type="button" className="participant__edit text-15 semibold brand"
                        aria-label="Edit participant" onClick={() => setEditing(true)}>Edit</button>
                </>
            )}
        </section>
    );
};

const Profile = () => {
    const { outputMode, setOutputMode, firstInput, setFirstInput } = useStudy();
    const rounds = firstInput === 'touch' ? ['Touch', 'Gesture'] : ['Gesture', 'Touch'];

    return (
        <main className="page">
            <ScreenNav profile={false} />
            <h1 className="text-34 bold">Profile</h1>

            <ParticipantCard />

            <h2 className="section-label">STUDY SETUP</h2>
            <section className="study-setup card">
                <SettingTitle>Output modality</SettingTitle>
                <Segmented label="Output modality" value={outputMode} onChange={setOutputMode}
                    options={[{ value: 'text', label: 'Text' }, { value: 'audio', label: 'Audio + text' }]} />
                <p className="text-13 muted">
                    Between subjects. Each participant gets one output for the whole session, for the answers and the word map.
                </p>

                <hr />

                <SettingTitle>Input order</SettingTitle>
                <Segmented label="Input order" value={firstInput} onChange={setFirstInput}
                    options={[{ value: 'touch', label: 'Touch first' }, { value: 'gesture', label: 'Gesture first' }]} />
                <div className="rounds">
                    {rounds.map((round, i) => (
                        <div key={round} className={`round ${i === 0 ? 'round--now' : ''}`}>
                            <span className="round__number text-13 bold">{i + 1}</span>
                            <div>
                                <p className="text-15 semibold">{round}</p>
                                <p className={`text-12 ${i === 0 ? 'brand' : 'muted'}`}>{i === 0 ? 'Now' : 'Next'}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="text-13 muted">
                    Within subjects. Every participant tries both inputs. Alternate the order so half start with touch and half with gesture.
                </p>
            </section>

            <h2 className="section-label">LANGUAGES</h2>
            <LanguageCard darkLabels />

            <h2 className="section-label">SESSION</h2>
            {/* Resetting and ending a session have no working feature yet, so these buttons are disabled */}
            <section className="session card text-17">
                <button type="button" disabled>Reset saved words <span aria-hidden="true">›</span></button>
                <button type="button" className="session__end" disabled>End session <span aria-hidden="true">›</span></button>
            </section>
        </main>
    );
};

export default Profile;
