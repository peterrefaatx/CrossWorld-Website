import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Light theme temporarily disabled - always use dark mode
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // When on admin routes or contact page, don't force dark mode
    if (window.location.pathname.startsWith('/islamworld') || window.location.pathname.includes('/contact')) {
      return;
    }

    const root = window.document.documentElement;
    const body = window.document.body;
    
    // Remove both classes first
    root.classList.remove('light', 'dark');
    
    // Always add dark theme for public site
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
    root.style.backgroundColor = '#01111d';
    body.style.backgroundColor = '#01111d';

    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((m) => m.setAttribute('content', '#01111d'));
    
    // Save to localStorage
    localStorage.setItem('theme', 'dark');
  }, [theme]);

  const toggleTheme = () => {
    // Disabled - always stay in dark mode
    // setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const value = {
    theme: 'dark', // Always return dark
    setTheme,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
