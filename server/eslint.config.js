import globals from 'globals';
import js from '@eslint/js';

export default [
  {ignores:['node_modules/**','uploads/**']},
  js.configs.recommended,
  {files:['**/*.js'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:{...globals.node,...globals.browser}},rules:{'no-unused-vars':['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_'}]}}
];
