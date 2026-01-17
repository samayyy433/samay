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
        silver: {
          50: '#F8F8F8',
          100: '#E8E8E8',
          200: '#D3D3D3',
          300: '#BDBDBD',
          400: '#A8A8A8',
          500: '#909090',
          600: '#787878',
          700: '#606060',
          800: '#484848',
          900: '#303030',
        },
      },
    },
  },
  plugins: [],
}