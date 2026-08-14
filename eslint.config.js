const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/**', '.expo/**', 'coverage/**', '.pnpm-store/**'],
    rules: {
      'react-hooks/exhaustive-deps': 'warn'
    }
  }
]);
