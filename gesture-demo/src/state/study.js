import { createContext, useContext } from 'react';

// Settings, saved words and progress for this session. Saved and learned
// words and the participant stay until the browser tab is closed, a page reload resets the rest.
export const StudyContext = createContext(null);

export const useStudy = () => useContext(StudyContext);
