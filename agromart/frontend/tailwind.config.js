/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        field: {
          50: '#f3f6ee',
          100: '#e3ebd6',
          200: '#c8d8ad',
          300: '#a6c07e',
          400: '#84a856',
          500: '#5f8235',
          600: '#496627',
          700: '#385020',
          800: '#2c3f1c',
          900: '#1f2d15',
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
          50: '#fdf9ec',
          100: '#f9edc6',
          200: '#f3da8c',
          300: '#eac352',
          400: '#dfa92e',
          500: '#c68d1f',
          600: '#9c6c18',
        },
        paper: '#faf6ec',
        ink: '#211d16',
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
