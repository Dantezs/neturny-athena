module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './app.html',
    './folio/**/*.{js,html}',
    './folio-bridge.js',
    './folio-athena.css'
  ],
  theme: {
    extend: {
      colors: {
        acid: '#e3ded1',
        brand: '#a96460',
        'brand-soft': '#c3968c',
        'brand-pale': '#e1c8bd',
        'brand-deep': '#493231',
        canvas: '#090a0c',
        'ui-text': '#f5f5f1',
        'ui-muted': '#a19a99',
        'ui-panel': '#151619',
        'ui-border': '#393133',
        'chart-accent': '#c9b8a8'
      }
    }
  },
  plugins: []
}