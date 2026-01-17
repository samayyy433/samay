module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        dark: {
          DEFAULT: '#121212',
          bg: '#121212',
          border: '#2A2A2A',
          card: '#1A1A1A',
        },
        orange: {
          DEFAULT: '#D86B2C',
          primary: '#D86B2C',
          secondary: '#F2A154',
          light: '#F2A154',
          hover: '#C05A20',
        },
        text: {
          DEFAULT: '#F5F5F5',
          primary: '#F5F5F5',
          secondary: '#B0B0B0',
          muted: '#808080',
        },
      },
    },
  },
  plugins: [],
}