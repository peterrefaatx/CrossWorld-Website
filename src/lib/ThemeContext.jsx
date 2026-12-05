import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Light theme temporarily disabled - always use dark mode
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    // When on admin routes, team routes or contact page, don't force dark mode or override app styling
    const p = window.location.pathname;
    if (p.startsWith('/islamworld') || p.startsWith('/team') || p.startsWith('/datacenter') || p.includes('/contact')) {
      return;
    }

    const root = window.document.documentElement;
    const body = window.document.body;
    
    // Ensure dark class is active on root without triggering remove/add class jitter
    if (!root.classList.contains('dark')) {
      root.classList.add('dark');
    }
    root.classList.remove('light');
    
    // Always add dark theme for public site
    root.style.colorScheme = 'dark';
    if (root.style.backgroundColor !== '#01111d') {
      root.style.backgroundColor = '#01111d';
    }
    if (body.style.backgroundColor !== '#01111d') {
      body.style.backgroundColor = '#01111d';
    }

    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((m) => m.setAttribute('content', '#01111d'));
    
    // Save to localStorage
    try {
      localStorage.setItem('theme', 'dark');
    } catch (e) {}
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
