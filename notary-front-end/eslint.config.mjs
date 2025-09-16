import { includeIgnoreFile } from '@eslint/compat';
import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import ts from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import reactPlugin from 'eslint-plugin-react';
import * as reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tailwind from 'eslint-plugin-tailwindcss';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import path from 'path';
import tseslint from 'typescript-eslint';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const gitignorePath = path.resolve(__dirname, '.gitignore');

const ignorePatterns = ['dist'];
/**
 * @type {  {rules: import('@stylistic/eslint-plugin').RuleOptions} & import('typescript-eslint').InfiniteDepthConfigWithExtends }
 */
const stylisticConfig = {
  plugins: {
    '@stylistic': stylistic,
  },
  rules: {
    '@stylistic/array-bracket-spacing': 2,
    '@stylistic/arrow-parens': 2,
    '@stylistic/arrow-spacing': 2,
    '@stylistic/block-spacing': 2,
    '@stylistic/brace-style': 2,

    '@stylistic/comma-spacing': 2,
    '@stylistic/comma-style': 2,
    '@stylistic/computed-property-spacing': 2,
    '@stylistic/dot-location': 0,
    '@stylistic/eol-last': 2,
    '@stylistic/generator-star-spacing': 2,

    '@stylistic/indent-binary-ops': 0,
    '@stylistic/jsx-closing-bracket-location': 2,
    '@stylistic/jsx-closing-tag-location': 0,
    '@stylistic/jsx-curly-brace-presence': 2,
    '@stylistic/jsx-curly-newline': 2,
    '@stylistic/jsx-curly-spacing': 2,
    '@stylistic/jsx-equals-spacing': 2,
    '@stylistic/jsx-first-prop-new-line': 2,
    '@stylistic/jsx-function-call-newline': 2,
    '@stylistic/jsx-indent-props': 0,
    '@stylistic/jsx-max-props-per-line': 0,
    '@stylistic/jsx-one-expression-per-line': 0,

    '@stylistic/jsx-tag-spacing': 2,
    '@stylistic/jsx-wrap-multilines': 2,
    '@stylistic/key-spacing': 2,
    '@stylistic/keyword-spacing': 2,
    '@stylistic/lines-between-class-members': 2,
    '@stylistic/member-delimiter-style': 2,
    '@stylistic/multiline-ternary': 0,
    '@stylistic/new-parens': 2,
    '@stylistic/no-extra-parens': 0,
    '@stylistic/no-floating-decimal': 2,
    '@stylistic/no-mixed-operators': 0,
    '@stylistic/no-mixed-spaces-and-tabs': 2,
    '@stylistic/no-multi-spaces': 2,
    '@stylistic/no-multiple-empty-lines': 2,
    '@stylistic/no-tabs': 2,
    '@stylistic/no-trailing-spaces': 2,
    '@stylistic/no-whitespace-before-property': 2,

    '@stylistic/operator-linebreak': 2,
    '@stylistic/padded-blocks': 0,
    '@stylistic/quote-props': 0,

    '@stylistic/rest-spread-spacing': 2,
    '@stylistic/semi': 2,
    '@stylistic/semi-spacing': 2,
    '@stylistic/space-before-blocks': 2,
    '@stylistic/space-before-function-paren': 0,
    '@stylistic/space-in-parens': 2,
    '@stylistic/space-infix-ops': 2,
    '@stylistic/space-unary-ops': 2,
    '@stylistic/spaced-comment': 2,
    '@stylistic/template-curly-spacing': 2,
    '@stylistic/template-tag-spacing': 2,
    '@stylistic/type-annotation-spacing': 2,
    '@stylistic/type-generic-spacing': 2,
    '@stylistic/type-named-tuple-spacing': 2,
    '@stylistic/wrap-iife': 2,
    '@stylistic/yield-star-spacing': 2,
    '@stylistic/array-bracket-newline': 0,
    '@stylistic/array-element-newline': 0,
    '@stylistic/curly-newline': 0,

    '@stylistic/function-call-spacing': 0,
    '@stylistic/implicit-arrow-linebreak': 0,
    '@stylistic/jsx-child-element-spacing': 0,
    '@stylistic/jsx-indent': 0,
    '@stylistic/jsx-self-closing-comp': 0,
    '@stylistic/line-comment-position': 0,
    '@stylistic/max-len': 0,
    '@stylistic/max-statements-per-line': 0,
    '@stylistic/multiline-comment-style': 0,
    '@stylistic/newline-per-chained-call': 0,
    '@stylistic/no-confusing-arrow': 0,
    '@stylistic/no-extra-semi': 0,
    '@stylistic/nonblock-statement-body-position': 0,
    '@stylistic/object-curly-newline': 0,
    '@stylistic/object-property-newline': 0,
    '@stylistic/one-var-declaration-per-line': 0,
    '@stylistic/padding-line-between-statements': 0,
    '@stylistic/semi-style': 0,
    '@stylistic/switch-colon-spacing': 0,
    '@stylistic/jsx-pascal-case': 0,
    '@stylistic/jsx-props-no-multi-spaces': 0,
    '@stylistic/jsx-sort-props': 0,
    '@stylistic/jsx-newline': 0,
    '@stylistic/function-call-argument-newline': 0,
    '@stylistic/function-paren-newline': 0,
    '@stylistic/linebreak-style': 0,
    '@stylistic/lines-around-comment': 0,
    '@stylistic/wrap-regex': 0,
    '@stylistic/jsx-quotes': 0,
    '@stylistic/quotes': 0,
    '@stylistic/indent': 0,
    '@stylistic/func-call-spacing': 0,
    '@stylistic/comma-dangle': 0,
    '@stylistic/object-curly-spacing': 0,
  },
};
export default tseslint.config(
  stylisticConfig,
  {
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      /* -------------------------------------------------------------------------- */
      /*                            remove unused imports                           */
      /* -------------------------------------------------------------------------- */
      // 'unused-imports/no-unused-imports': 2,
      // 'unused-imports/no-unused-vars': [
      //   2,
      //   { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_' },
      // ],
    },
  },
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
    },
    rules: {
      'import/newline-after-import': [2, { count: 1 }],
      'import/extensions': [
        2,
        'ignorePackages',
        {
          js: 'never',
          jsx: 'never',
          ts: 'never',
          tsx: 'never',
          '': 'never',
        },
      ],
      'simple-import-sort/exports': 2,
      'simple-import-sort/imports': 2,

      'import/no-deprecated': 1,

      'import/no-default-export': 0,
      'import/no-internal-modules': 0,
      'import/order': 0,
      'import/no-extraneous-dependencies': 0,
      'import/prefer-default-export': 0,
      'import/no-duplicates': 0,
      'import/no-unresolved': 0,

      'import/first': 'error',
    },
  },
  reactPlugin.configs.flat.recommended,
  reactPlugin.configs.flat['jsx-runtime'],
  ...[
    ...tailwind.configs['flat/recommended'],
    {
      rules: {
        'tailwindcss/enforces-negative-arbitrary-values': 0,
        'tailwindcss/no-custom-classname': 0,
      },
      settings: {
        tailwindcss: {
          callees: ['classnames', 'clsx', 'ctl', 'cn', 'cva'],
          // config: 'tailwind.config.ts',
          cssFiles: ['**/*.css', '!**/node_modules', '!**/.*', '!**/dist', '!**/build'],
          cssFilesRefreshRate: 5000,
          removeDuplicates: true,
          skipClassAttribute: false,
          whitelist: [],
          tags: [],
          classRegex: '^class(Name)?$|^tw',
        },
      },
    },
  ],

  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    plugins: {
      'react-refresh': reactRefresh,
    },
    rules: { ...reactRefresh.configs.recommended.rules, 'react-refresh/only-export-components': 0 },
  },

  {
    plugins: {
      '@typescript-eslint': ts,
    },
    rules: {
      // ...ts.configs.recommended.rules,
      '@typescript-eslint/no-shadow': 1,
      '@typescript-eslint/consistent-type-imports': 1,

      // Rules with value 0
      '@typescript-eslint/ban-types': 0,
      '@typescript-eslint/no-explicit-any': 0,
      '@typescript-eslint/no-use-before-define': 2,
      '@typescript-eslint/no-unused-vars': [
        2,
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  ...[
    importPlugin.flatConfigs.recommended,
    importPlugin.flatConfigs.errors,
    importPlugin.flatConfigs.warnings,
    {
      rules: {
        'import/newline-after-import': [2, { count: 1 }],
        'import/no-default-export': 0,
        'import/no-internal-modules': 0,
        'import/no-extraneous-dependencies': 0,
        'import/prefer-default-export': 0,
        'import/no-duplicates': 0,
        'import/no-unresolved': 0,
        'import/order': 0,
        'import/no-deprecated': 1,
        'import/first': 2,
      },
    },
  ],

  {
    ignores: ignorePatterns,
  },
  includeIgnoreFile(gitignorePath),

  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.mjs'],

    languageOptions: {
      globals: { ...globals.browser },
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
        project: './tsconfig.json',
      },
      parser: tsParser,
    },
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
      'import/resolver': {
        typescript: {},
      },
      react: {
        version: 'detect',
      },
    },
    rules: {
      ...eslint.configs.recommended.rules,
      'constructor-super': 2,
      curly: 2,
      'dot-notation': 2,
      'eol-last': 2,
      eqeqeq: [2, 'smart'],
      'guard-for-in': 2,
      'id-match': 2,
      'max-classes-per-file': [2, 1],
      'new-parens': 2,
      'no-bitwise': 2,
      'no-caller': 2,
      'no-cond-assign': 2,
      'no-debugger': 2,
      'no-duplicate-case': 2,
      'no-eval': 2,
      'no-extra-bind': 2,
      'no-fallthrough': 2,
      'no-invalid-this': 2,
      'no-irregular-whitespace': 2,
      'no-multiple-empty-lines': [2, { max: 1 }],
      'no-new-func': 2,
      'no-new-wrappers': 2,
      'no-return-await': 2,
      'no-sequences': 2,
      'no-sparse-arrays': 2,
      'no-template-curly-in-string': 2,
      'no-throw-literal': 2,
      'no-trailing-spaces': 2,
      'no-undef-init': 2,
      'no-unsafe-finally': 2,
      'no-unused-expressions': 2,
      'no-unused-labels': 2,
      'no-var': 2,
      'object-shorthand': 2,
      'prefer-const': 2,
      'prefer-object-spread': 2,
      'quote-props': [2, 'as-needed'],
      radix: 2,
      'use-isnan': 2,
      // Rules with value 1
      complexity: [1, 20],

      'no-empty': 1,

      // Rules with value 0
      '@typescript-eslint/ban-types': 0,
      'arrow-body-style': 0,

      'no-duplicate-imports': 0,
      'no-redeclare': 0,
      'no-continue': 0,
      'no-promise-executor-return': 0,
      'consistent-return': 0,
      'no-plusplus': 0,
      'no-await-in-loop': 0,
      'no-unused-vars': 0,

      camelcase: 0,
      'no-use-before-define': 0,
      'default-case': 0,
      'no-useless-constructor': 0,
      'no-empty-function': 0,

      'no-param-reassign': 0,
      'no-restricted-syntax': 0,

      'react/prop-types': 0,
      'import/no-duplicates': 0,

      'no-undef': 0,
      'import/no-named-as-default-member': 0,
      'prettier/prettier': [2, {}, { usePrettierrc: true }],
    },
  },
  {
    extends: [eslintPluginPrettierRecommended],
  },
);
