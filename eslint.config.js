import google from 'eslint-config-google';
import js from '@eslint/js';
import globals from 'globals';

// eslint-config-google still lists two rules that ESLint removed in v9. Everything else from it is
// style, so it is downgraded to warnings.
const { 'valid-jsdoc': _validJsdoc, 'require-jsdoc': _requireJsdoc, ...googleStyle } = google.rules;
const googleRules = Object.fromEntries(Object.entries(googleStyle).map(([rule, setting]) => {
  const [severity, ...options] = Array.isArray(setting) ? setting : [setting];
  const isOff = severity === 0 || severity === 'off';
  return [rule, isOff ? 'off' : ['warn', ...options]];
}));

/*
 * House style. The google preset is the base, adjusted to match how this codebase is actually
 * written. Style rules are warnings; new code should not add any. Correctness rules (from
 * js.configs.recommended) stay errors.
 */
const houseStyle = {
  'indent': ['warn', 2, {
    SwitchCase: 1,
    ignoredNodes: ['TemplateLiteral *', 'ConditionalExpression'],
  }],
  'max-len': ['warn', {
    code: 100,
    ignoreUrls: true,
    ignoreStrings: true,
    ignoreTemplateLiterals: true,
    ignoreRegExpLiterals: true,
  }],
  'object-curly-spacing': ['warn', 'always'],
  'comma-dangle': ['warn', 'only-multiline'],
  'operator-linebreak': ['warn', 'before'],
  'quotes': ['warn', 'single', { avoidEscape: true, allowTemplateLiterals: true }],
  'semi': ['warn', 'always'],
  'spaced-comment': ['warn', 'always', {
    markers: ['===', '=', '/'],
    exceptions: ['=', '*', '-'],
    block: { balanced: false },
  }],
  'no-trailing-spaces': 'warn',
  'array-bracket-spacing': 'warn',
  'padded-blocks': 'off', // blank lines after `{` are house style
  'no-multi-spaces': 'warn',
  'eol-last': 'warn',
  'quote-props': ['warn', 'consistent-as-needed'],
  'brace-style': ['warn', '1tbs', { allowSingleLine: true }],
  'block-spacing': 'warn',
  'curly': 'off', // mixed in the codebase
  'prefer-const': 'warn',
  'one-var': 'off',
  'arrow-parens': 'off', // mixed in the codebase; not worth churn
  'camelcase': 'off', // library hooks like markdown-it's `link_open` are named by the library
  'new-cap': 'off',
  'no-extra-boolean-cast': 'off', // `!!this.isSignedIn` is house style
  'no-useless-escape': 'warn',
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
  'guard-for-in': 'warn',
};

export default [
  {
    ignores: [
      '_site/**',
      '**/node_modules/**',
    ],
  },
  js.configs.recommended,
  { rules: { ...googleRules, ...houseStyle } },
  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    // Data files and the content store run in Node at build time
    files: ['src/_data/**/*.js', 'src/lib/**/*.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['scripts/**/*.{js,mjs}', '*.{js,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
];
