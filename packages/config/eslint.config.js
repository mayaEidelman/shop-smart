// Shared ESLint flat config for every TypeScript workspace.
const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.expo/**',
      '**/.turbo/**',
      '**/web-build/**',
      'docs/**',
    ],
  },
  {
    rules: {
      // Money is integer agorot; floats sneak in through parseFloat/toFixed.
      'no-restricted-globals': ['error', { name: 'parseFloat', message: 'Money is integer agorot.' }],
      'import/no-unresolved': 'off',
    },
  },
  {
    // zod convention: `export const Store = z.object(...)` next to `export type Store = ...`.
    files: ['packages/types/**'],
    rules: { '@typescript-eslint/no-redeclare': 'off' },
  },
];
