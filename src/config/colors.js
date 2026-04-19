// Design System - Color Palette
export const COLORS = {
  // Primary Colors
  primary: '#032c48',      // Dark blue - main background
  secondary: '#04365a',    // Slightly lighter blue
  accent: '#e67e22',       // Orange - CTAs and highlights
  
  // Neutral Colors
  foreground: '#1c1c1e',   // Text color
  muted: '#666666',        // Muted text
  border: '#e5e5e7',       // Borders
  
  // Semantic Colors
  success: '#34C759',      // Green
  warning: '#FF9500',      // Orange/Yellow
  error: '#FF3B30',        // Red
  info: '#007AFF',         // Blue
  
  // Backgrounds
  card: '#ffffff',         // Card background
  background: '#f5f5f7',   // Page background
  
  // Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.1)',
};

// Color Variants
export const COLOR_VARIANTS = {
  accent: {
    light: '#f39c12',
    main: '#e67e22',
    dark: '#d35400',
  },
  primary: {
    light: '#04365a',
    main: '#032c48',
    dark: '#021a2e',
  },
  success: {
    light: '#50E3C2',
    main: '#34C759',
    dark: '#1FA142',
  },
  error: {
    light: '#FF6B6B',
    main: '#FF3B30',
    dark: '#CC2E26',
  },
};

export default COLORS;
