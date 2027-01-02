import globals from 'globals'
import js from '@eslint/js'
import pluginQuery from '@tanstack/eslint-plugin-query'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

const reuse =
  '复用项目公共组件。缺少时用 pnpm ui:add <name> 引入官方组件，禁止手写替代。'
const tags = 'button|select|textarea|label|dialog|progress|meter|table'
const roles =
  'button|switch|combobox|listbox|dialog|alertdialog|menu|checkbox|radio|slider|tab|tablist|textbox|spinbutton|radiogroup|progressbar|menuitem|tree|treeitem|option'
const native =
  'JSXOpeningElement[name.type="JSXIdentifier"][name.name=/^[a-z]/]'
const literal = (name, values) =>
  `JSXAttribute[name.name="${name}"]:matches([value.value=/^(${values})$/i], [value.expression.value=/^(${values})$/i])`

const controlSelectors = [
  `JSXOpeningElement[name.name=/^(${tags})$/]`,
  `JSXOpeningElement[name.name="input"]:not(:has(> ${literal('type', 'hidden')}))`,
  `${native} > ${literal('role', roles)}`,
  `${native} > ${literal('data-slot', 'badge|button|card|checkbox|dialog|input|select-trigger|skeleton|switch|tabs-trigger')}`,
  'ImportExpression[source.value=/^@ui-sdk\\u002Freact\\u002F/]',
  'JSXOpeningElement[name.name=/^(div|span|li)$/] > JSXAttribute[name.name="onClick"]',
  `CallExpression:matches([callee.name="createElement"], [callee.property.name="createElement"])[arguments.0.value=/^(${tags}|input)$/]`,
]

const baseImports = {
  regex:
    '^(@ui-sdk/react$|@ui-sdk/core/internal/|@radix-ui/|@base-ui/|@react-aria/|(radix-ui|react-aria|react-aria-components|reka-ui|cmdk|sonner|react-day-picker|input-otp)(/|$))',
  message: '请使用 UI SDK 子路径和项目组件。',
}

export default defineConfig(
  { ignores: ['dist', 'coverage'] },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      ...pluginQuery.configs['flat/recommended'],
    ],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      'no-console': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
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
      // Enforce type-only imports for TypeScript types
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
          disallowTypeAnnotations: false,
        },
      ],
      // Prevent duplicate imports from the same module
      'no-duplicate-imports': 'error',
      'no-restricted-imports': ['error', { patterns: [baseImports] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/components/ui/**', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...controlSelectors.map((selector) => ({ selector, message: reuse })),
      ],
    },
  },
  // Date utilities and keyboard shortcuts aren't UI controls. Scope the
  // existing composite controls to the specific parts they need.
  ...[
    ['src/**/*.{ts,tsx}', 'date|shortcuts'],
    ['src/components/password-input.tsx', 'password-input'],
    ['src/components/data-table/bulk-actions.tsx', 'toolbar'],
    ['src/components/data-table/faceted-filter.tsx', 'select'],
  ].map(([file, allowed]) => ({
    files: [file],
    ignores: ['src/components/ui/**', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            baseImports,
            {
              regex: `^@ui-sdk/react/(?!(${allowed})$)`,
              message: reuse,
            },
          ],
        },
      ],
    },
  })),
  {
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  }
)
