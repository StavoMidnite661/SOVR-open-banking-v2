/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sovr: {
          // SOVR Brand Colors
          primary: '#1E3A8A',      // Deep Blue
          secondary: '#3B82F6',     // Bright Blue  
          accent: '#FDE047',        // SOVR Gold
          success: '#10B981',       // Green
          warning: '#F59E0B',       // Amber
          danger: '#EF4444',        // Red
          dark: '#0F172A',          // Dark Background
          'dark-card': '#1E293B',   // Card Background
          'dark-border': '#334155', // Border Color
          'text-primary': '#F8FAFC', // Primary Text
          'text-secondary': '#94A3B8' // Secondary Text
        },
        // Bank Brand Colors
        banks: {
          boa: '#E31837',           // Bank of America Red
          chase: '#117ACA',         // Chase Blue
          wells: '#D71E2B',         // Wells Fargo Red
          citi: '#056DAE',          // Citibank Blue
          usbank: '#004C97',        // US Bank Blue
          pnc: '#F47216'            // PNC Orange
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Inter', 'system-ui', 'sans-serif']
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem'
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem'
      },
      boxShadow: {
        'glow': '0 0 20px rgba(59, 130, 246, 0.15)',
        'bank-card': '0 4px 20px rgba(0, 0, 0, 0.15)',
        'sovr-glow': '0 0 30px rgba(253, 224, 71, 0.3)'
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite alternate'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        pulseGlow: {
          '0%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)' },
          '100%': { boxShadow: '0 0 30px rgba(59, 130, 246, 0.6)' }
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography')
  ],
}
