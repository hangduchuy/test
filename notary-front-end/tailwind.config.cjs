/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./public/**/*.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    screens: {
      sm: '576px',
      md: '768px',
      lg: '992px',
      xl: '1200px',
      '2xl': '1600px',
      mobile: { max: '576px' },
    },
    fontSize: {
      0: '0.4rem',
      1: '0.45rem',
      2: '0.5rem',
      3: '0.55rem',
      4: '0.6rem',
      5: '0.65rem',
      6: '0.7rem',
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem',
      '5xl': '3rem',
      '6xl': '4rem',
      '7xl': '5rem',
      '8xl': '6rem',
      '9xl': '7rem',
    },
    extend: {
      colors: {
        gray: {
          border: '#e8e8e8',
          'border-2': '#dedede',
          90: '#edeef9',
          100: '#f7fafc',
          200: '#edf2f7',
          300: '#e2e8f0',
          400: '#cbd5e0',
          500: '#a0aec0',
          600: '#718096',
          700: '#4a5568',
          800: '#2d3748',
          900: '#1a202c',
        },
        blue: {
          100: '#ebf8ff',
          200: '#bee3f8',
          300: '#90cdf4',
          400: '#63b3ed',
          500: '#4299e1',
          600: '#3182ce',
          700: '#2b6cb0',
          800: '#2c5282',
          900: '#2a4365',
        },
        green: {
          DEFAULT: '#81D742',
        },
        red: {
          DEFAULT: '#E41E4D',
        },
        pink: {
          DEFAULT: '#C8007B',
        },
        primary: {
          100: '#EAF7FF',
          DEFAULT: '#038fde',
          dark: '#003369',
        },
        secondary: {
          DEFAULT: '#fa8c15',
        },
        'main-text': '#2A3037',
        'base-color': '#5E6282',
        main_deep_blue: '#003369',
        main_pink: '#C8007B',
        title: '#003369',
        'title-subtext': '#8187B9',
        paragraph: '#5E6282',
        title: '#003369',
        'active-color': '#81D742',

        // DEPRECATED: keep it just for backward compatibility
        // since renaming all this would be a big hassle
        'primary-color': '#038fde',
        'secondary-color': '#fa8c15',
        'label-color': '#8187B9',
        'dark-color': '#2A3037',
      },
      padding: {
        18: '4.5rem',
      },
    },
  },
  // corePlugins: {
  //   preflight: false,
  // },
};
