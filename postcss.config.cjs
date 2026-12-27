// Origen: OpenCode · openai/gpt-6.3-astra · razonamiento: high · 2026-12-27 · sesión ses_d4a8e74e1ffe5M7chrjWZfyEbC
module.exports = {
  plugins: [
    require('tailwindcss')({
      content: ['./src/**/*.{ts,tsx}'],
      theme: { extend: { fontFamily: { syne: ['Syne', 'sans-serif'] } } },
    }),
    require('autoprefixer')(),
  ],
};
