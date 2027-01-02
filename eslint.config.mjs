import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      'react/function-component-definition': [
        'error',
        { namedComponents: 'function-declaration' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              // Images in public/ are outside src, so @/ can't reach them
              regex: '^\\.\\./(?!.*public/)|^\\./.+/',
              message: 'Import from another folder with @/app/...',
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
