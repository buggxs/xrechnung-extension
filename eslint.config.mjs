import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules/'],
  },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser, ...globals.webextensions },
    },
  },
  {
    // The viewer page loads parser, formatter and renderer as classic scripts that share top-level names.
    files: ['js/xrechnung-renderer.js'],
    languageOptions: {
      globals: { XRechnungFormatter: 'readonly', NOT_SPECIFIED: 'readonly' },
    },
  },
  {
    files: ['viewer/viewer.js'],
    languageOptions: {
      globals: {
        XRechnungParser: 'readonly',
        XRechnungRenderer: 'readonly',
        UnsupportedInvoiceError: 'readonly',
      },
    },
  },
  {
    files: ['background.js'],
    languageOptions: {
      sourceType: 'module',
    },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
];
