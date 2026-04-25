// Theme utility classes for consistent light/dark mode styling

export const themeClasses = {
  // Text colors
  text: {
    primary: 'text-foreground',
    secondary: 'text-muted-foreground',
    accent: 'text-accent',
    white: 'text-gray-900 dark:text-white',
    muted: 'text-gray-600 dark:text-white/70',
  },
  
  // Background colors
  bg: {
    primary: 'bg-background',
    card: 'bg-card',
    muted: 'bg-muted',
    accent: 'bg-accent',
    glass: 'bg-white/80 dark:bg-white/5 backdrop-blur-md',
    glassCard: 'bg-white/90 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10',
  },
  
  // Border colors
  border: {
    default: 'border-gray-200 dark:border-white/10',
    muted: 'border-gray-300 dark:border-white/20',
    accent: 'border-accent',
  },
  
  // Headings
  heading: {
    h1: 'text-gray-900 dark:text-white font-bold',
    h2: 'text-gray-900 dark:text-white font-bold',
    h3: 'text-gray-800 dark:text-white font-semibold',
    h4: 'text-gray-800 dark:text-white font-semibold',
  },
  
  // Common patterns
  cardTitle: 'text-gray-900 dark:text-white font-bold',
  cardText: 'text-gray-700 dark:text-white/70',
  sectionTitle: 'text-gray-900 dark:text-white font-bold drop-shadow-lg',
  
  // Shadows
  shadow: {
    light: 'shadow-lg shadow-gray-200/50 dark:shadow-black/50',
    accent: 'shadow-lg shadow-accent/20 dark:shadow-accent/30',
  },
};

// Helper function to combine theme classes
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};
