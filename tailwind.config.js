module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pine: { 950: '#17231f', 900: '#21322c', 800: '#30463e', 700: '#455e54' },
        jade: { 50: '#f0f4f1', 100: '#dce7e0', 200: '#c2d3c9', 300: '#a3bcaf', 400: '#87a596', 500: '#6d9082', 600: '#58786b', 700: '#425e54', 800: '#354b43', 900: '#283a33' },
        mist: '#f6f7f3',
        amber2: '#c6a66b',
        amber: { 50: '#faf6ed', 100: '#f2e8d2', 200: '#e6d3a9', 700: '#8a6f3c', 800: '#715a31' },
        emerald: { 50: '#f1f5f2', 200: '#cbdcd2', 700: '#4d745e' },
        sky: { 50: '#f2f5f6', 700: '#55717c' },
        red: { 50: '#faf1ef', 200: '#e8c8c1', 500: '#aa6b60', 600: '#98594f', 700: '#7f473e' },
      },
      fontFamily: { display: ['var(--font-display)', 'sans-serif'], sans: ['var(--font-body)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
