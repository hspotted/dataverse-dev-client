import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

// Biome handles formatting and non-type-aware linting.
// ESLint is kept only for @typescript-eslint type-checked rules that require tsc.
export default defineConfig({
  files: ['src/**/*.ts', 'tests/**/*.ts'],
  ignores: ['dist/**', 'coverage/**', 'node_modules/**'],
  extends: [tseslint.configs.recommendedTypeChecked],
  languageOptions: {
    parserOptions: {
      project: './tsconfig.eslint.json',
      tsconfigRootDir: import.meta.dirname
    }
  },
  rules: {
    '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    // Handled by Biome — disable to avoid duplicate reports
    '@typescript-eslint/no-unused-vars': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-non-null-assertion': 'off'
  }
})
