import micIcon from '../assets/icons/mic.svg';
import './QuestionSheet.css';

// Sheet to ask about the object in focus. Only "What is this?" has somewhere to
// go; the other questions, typing and voice have no feature yet and are disabled.
const QuestionSheet = ({ name, onAskWhat }) => (
    <section className="question-sheet">
        <h2 className="text-17 semibold">Ask about the {name}</h2>
        <div className="question-sheet__chips text-14 semibold">
            <button type="button" className="primary-button" onClick={onAskWhat}>What is this?</button>
            <button type="button" disabled>What color is it?</button>
            <button type="button" disabled>What is it made of?</button>
        </div>
        <div className="question-sheet__input">
            <input className="text-16" type="text" placeholder="Type a question…" aria-label="Type a question" disabled />
            <button type="button" className="primary-button" aria-label="Ask with your voice" disabled>
                <img src={micIcon} alt="" />
            </button>
        </div>
    </section>
);

export default QuestionSheet;
