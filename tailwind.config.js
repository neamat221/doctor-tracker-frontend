module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pine: { 950: '#0c2421', 900: '#12332f', 800: '#1a443e', 700: '#245a52' },
        jade: { 50: '#eaf5f2', 100: '#cfe8e1', 500: '#2a9078', 600: '#1f7a68', 700: '#18624f' },
        mist: '#eef3f2',
        amber2: '#e9b44c',
      },
      fontFamily: { display: ['var(--font-display)', 'sans-serif'], sans: ['var(--font-body)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
