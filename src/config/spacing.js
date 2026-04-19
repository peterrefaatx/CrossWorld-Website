// Design System - Spacing Scale
export const SPACING = {
  // Base units (in rem)
  xs: '0.25rem',    // 4px
  sm: '0.5rem',     // 8px
  md: '1rem',       // 16px
  lg: '1.5rem',     // 24px
  xl: '2rem',       // 32px
  '2xl': '3rem',    // 48px
  '3xl': '4rem',    // 64px
  '4xl': '6rem',    // 96px
  
  // Common combinations
  section: '3rem',  // Section padding
  container: '1.5rem', // Container padding
  card: '1.5rem',   // Card padding
  button: '0.75rem', // Button padding
};

// Responsive spacing
export const RESPONSIVE_SPACING = {
  mobile: {
    section: '1.5rem',
    container: '1rem',
    card: '1rem',
  },
  tablet: {
    section: '2rem',
    container: '1.5rem',
    card: '1.5rem',
  },
  desktop: {
    section: '3rem',
    container: '2rem',
    card: '2rem',
  },
};

export default SPACING;
