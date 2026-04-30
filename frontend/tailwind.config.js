/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary - Forest Greens
        primary: '#154212',
        'primary-container': '#2d5a27',
        'on-primary': '#ffffff',
        'on-primary-container': '#9dd090',

        // Secondary - Soil Browns
        secondary: '#805533',
        'secondary-container': '#fdc39a',
        'on-secondary': '#ffffff',
        'on-secondary-container': '#794e2e',

        // Tertiary - WhatsApp Green
        tertiary: '#00431a',
        'tertiary-container': '#005d27',
        'on-tertiary': '#ffffff',
        'on-tertiary-container': '#37de6f',

        // Error - Soft Red
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error': '#ffffff',
        'on-error-container': '#93000a',

        // Surface Tonal Palette - "No-Line" System
        surface: '#f9f9f8',
        'surface-dim': '#d9dad9',
        'surface-bright': '#f9f9f8',
        'surface-container-low': '#f3f4f3',
        'surface-container': '#edeeed',
        'surface-container-high': '#e7e8e7',
        'surface-container-highest': '#e1e3e2',
        'surface-container-lowest': '#ffffff',
        'on-surface': '#191c1c',
        'on-surface-variant': '#42493e',
        'on-background': '#191c1c',

        // Outline & Border
        outline: '#72796e',
        'outline-variant': '#c2c9bb',

        // Semantic Colors
        'inverse-primary': '#a1d494',
        'inverse-surface': '#2e3131',
        'inverse-on-surface': '#f0f1f0',
        'primary-fixed': '#bcf0ae',
        'on-primary-fixed': '#002201',
        'primary-fixed-dim': '#a1d494',
        'tertiary-fixed': '#66ff8e',
        'on-tertiary-fixed': '#002109',
        'tertiary-fixed-dim': '#3de273',

        // Custom Earthy Accents
        'earth-dark': '#2D5A27',
        'earth-light': '#a1d494',
        'soil-dark': '#653d1e',
        'soil-light': '#f4bb92',
      },
      borderRadius: {
        'DEFAULT': '0.125rem',
        'lg': '0.25rem',
        'xl': '0.5rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
      },
      fontFamily: {
        headline: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        label: ['Inter', 'sans-serif'],
      },
      fontSize: {
        // Display sizes - Editorial feel
        'display-lg': ['4.5rem', { lineHeight: '1.1', letterSpacing: '-0.02', fontWeight: '800' }],
        'display-md': ['3rem', { lineHeight: '1.2', letterSpacing: '-0.015', fontWeight: '700' }],
        'display-sm': ['2.25rem', { lineHeight: '1.3', letterSpacing: '-0.01', fontWeight: '700' }],

        // Headline sizes
        'headline-lg': ['2rem', { lineHeight: '1.3', letterSpacing: '-0.01', fontWeight: '700' }],
        'headline-md': ['1.5rem', { lineHeight: '1.4', fontWeight: '600' }],

        // Body text
        'body-lg': ['1.125rem', { lineHeight: '1.6', letterSpacing: '0' }],
        'body-md': ['1rem', { lineHeight: '1.6', letterSpacing: '0' }],
        'body-sm': ['0.875rem', { lineHeight: '1.5', letterSpacing: '0' }],

        // Label text
        'label-lg': ['0.875rem', { lineHeight: '1.4', letterSpacing: '0.01', fontWeight: '600' }],
        'label-md': ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.015', fontWeight: '500' }],
        'label-sm': ['0.625rem', { lineHeight: '1.3', letterSpacing: '0.02', fontWeight: '600' }],
      },
      boxShadow: {
        // Editorial shadows - soft, ambient lighting
        'editorial': '0 20px 40px rgba(25, 28, 28, 0.06)',
        'editorial-lg': '0 25px 50px rgba(25, 28, 28, 0.08)',
        'glass': '0 8px 32px rgba(0, 0, 0, 0.04)',
        'float': '0 10px 30px rgba(21, 66, 18, 0.1)',
      },
      backdropBlur: {
        'glass': '24px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
}
