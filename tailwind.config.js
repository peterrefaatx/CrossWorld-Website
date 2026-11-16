/** @type {import('tailwindcss').Config} */
module.exports = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Open Sans'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        heading: ["'Open Sans'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        opensans: ["'Open Sans'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        roboto: ["'Roboto'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        'space-grotesk': ["'Space Grotesk'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        space: ["'Space Grotesk'", "'Baloo Bhaijaan 2'", "'Cairo'", 'sans-serif'],
        bebas: ["'Bebas Neue'", 'sans-serif'],
        mada: ["'Mada'", 'sans-serif'],
        baloo: ["'Baloo Bhaijaan 2'", "'Mada'", 'sans-serif'],
        kufi: ["'Cairo'", 'sans-serif'],
        cairo: ["'Cairo'", 'sans-serif'],
        'roboto-grotesk': ["'Roboto'", "'Space Grotesk'", "'Cairo'", 'sans-serif'],
        grotesk: ["'Space Grotesk'", "'Roboto'", "'Cairo'", 'sans-serif'],
        gsc: ["'Roboto'", "'Space Grotesk'", "'Cairo'", 'sans-serif'],
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))'
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))'
        }
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
        'loaderAnim': {
          '0%': { inset: '0 35px 35px 0' },
          '12.5%': { inset: '0 35px 0 0' },
          '25%': { inset: '35px 35px 0 0' },
          '37.5%': { inset: '35px 0 0 0' },
          '50%': { inset: '35px 0 0 35px' },
          '62.5%': { inset: '0 0 0 35px' },
          '75%': { inset: '0 0 35px 35px' },
          '87.5%': { inset: '0 0 35px 0' },
          '100%': { inset: '0 35px 35px 0' },
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'shimmer': 'shimmer 1.5s infinite',
        'loaderAnim': 'loaderAnim 2.5s infinite',
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
}