import React, { useState, useEffect } from 'react';
import './DarkModeToggle.css';

const DarkModeToggle = () => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        // Check local storage or preference
        const savedMode = localStorage.getItem('darkMode') === 'true';
        setIsDark(savedMode);
        if (savedMode) {
            document.body.classList.add('dark-mode');
        }
    }, []);

    const toggleTheme = () => {
        const newMode = !isDark;
        setIsDark(newMode);
        localStorage.setItem('darkMode', newMode);

        if (newMode) {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
    };

    return (
        <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Dark Mode">
            {isDark ? '☀️' : '🌙'}
        </button>
    );
};

export default DarkModeToggle;
