// ESLint flat config（ESLint 9 现代写法）。
// 规则层：捕获未用变量、any、未处理异常等「可被自动检查」的问题。
// 格式交给 Prettier，这里用 eslint-config-prettier 关闭冲突规则。
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  // 忽略目录
  {
    ignores: ['node_modules/', 'dist/', 'coverage/'],
  },

  // 基础 + TS 推荐规则
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // 项目自定义规则（与 CLAUDE.md 的「告知层」呼应）
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      // 「不要 throw 字面量」由 CLAUDE.md 约定 + TS 类型系统兜底
      eqeqeq: ['error', 'always'],
    },
  },

  // Node 脚本（如 .claude/hooks/*.mjs）需要 Node 全局变量，否则 no-undef 误报
  {
    files: ['**/*.mjs', '**/*.cjs'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
      },
    },
  },

  // 关闭所有与 Prettier 冲突的规则（必须放最后）
  prettier,
);
