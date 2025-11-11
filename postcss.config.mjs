/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {}, // ✅ new correct plugin package
    autoprefixer: {},
  },
};

export default config;
