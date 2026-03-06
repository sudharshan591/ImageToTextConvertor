import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './pages/Home';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) return saved === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      <Header darkMode={darkMode} onToggleDark={() => setDarkMode((v) => !v)} />
      <div className="pt-[73px]">
        <Home />
      </div>
    </div>
  );
}
