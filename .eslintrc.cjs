module.exports = {
  env: { browser: true, node: true, es2020: true },
  ignorePatterns: ['node_modules/', 'dist/', 'folio/', 'folio-bridge.js', 'leitor.js'],
  parserOptions: { ecmaVersion: 2020, sourceType: 'module' },
  rules: {
    'no-console': 'warn',
    'no-unused-vars': ['error', { 'argsIgnorePattern': '^_' }],
    'semi': ['error', 'always'],
    'quotes': ['error', 'single', { 'allowTemplateLiterals': true }],
    'no-undef': 'error'
  }
}
