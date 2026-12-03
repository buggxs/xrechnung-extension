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
    // The viewer loads the CII parser after the UBL parser; parse() hands CII invoices to it at runtime.
    files: ['js/xrechnung-parser.js'],
    languageOptions: {
      globals: { XRechnungCiiParser: 'readonly' },
    },
  },
  {
    files: ['js/xrechnung-cii-parser.js'],
    languageOptions: {
      globals: {
        XmlPathReader: 'readonly',
        UnsupportedInvoiceError: 'readonly',
      },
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
