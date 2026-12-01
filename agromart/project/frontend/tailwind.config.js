/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        field: {
          50: '#f2f7ed',
          100: '#dfedd2',
          200: '#bfdaa8',
          300: '#97c178',
          400: '#6fa350',
          500: '#4c7f32',
          600: '#396324',
          700: '#2d4d1d',
          800: '#243d18',
          900: '#152409',
        },
        soil: {
          50: '#faf3ea',
          100: '#f0dec4',
          200: '#dfb787',
          300: '#c8904f',
          400: '#a76b34',
          500: '#835127',
          600: '#653e1f',
          700: '#4a2e18',
          800: '#332012',
          900: '#22150c',
        },
        wheat: {
          50: '#fdf8e9',
          100: '#faecc0',
          200: '#f5d878',
          300: '#eebe3e',
          400: '#e0a51f',
          500: '#c2871a',
          600: '#986815',
        },
        rust: {
          50: '#fdf2ee',
          100: '#f8ddd0',
          200: '#f0b79d',
          300: '#e38c67',
          400: '#cf6a42',
          500: '#b24f2c',
          600: '#8e3c22',
        },
        paper: '#faf7ee',
        ink: '#1c1912',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Work Sans"', 'sans-serif'],
      },
      backgroundImage: {
        rows: 'repeating-linear-gradient(180deg, rgba(31,45,21,0.035) 0px, rgba(31,45,21,0.035) 2px, transparent 2px, transparent 26px)',
      },
    },
  },
  plugins: [],
};
