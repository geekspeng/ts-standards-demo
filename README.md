# ts-standards-demo

演示如何用 **Claude Code 约束 TypeScript 编程规范**——把「告诉 AI 该怎么写」和「工具兜底强制」组合成完整闭环。

## 约束层级一览

| 层   | 机制                            | 管什么                               | 强制度                   |
| ---- | ------------------------------- | ------------------------------------ | ------------------------ |
| 告知 | [`CLAUDE.md`](./CLAUDE.md)      | 命名/错误处理/架构偏好/提交规范      | 软（Claude 尽量遵守）    |
| 格式 | [Prettier](./.prettierrc.json)  | 缩进/引号/换行/行宽                  | 硬（hook 自动修）        |
| 规则 | [ESLint](./eslint.config.js)    | 未用变量、`any`、抛字面量、`==`      | 硬（hook 自动修 + 报错） |
| 类型 | [tsc](./tsconfig.json) `strict` | 类型安全、`noUncheckedIndexedAccess` | 硬（`pnpm typecheck`）   |
| 验证 | [Vitest](./src/math.test.ts)    | 行为正确性                           | 硬（`pnpm test`）        |

> CLAUDE.md 负责**约定**（无法 lint 的规则），ESLint/Prettier 负责**兜底强制**（可检查的规则）。两层缺一不可：只靠 CLAUDE.md 偶尔会漏；只靠 lint 又表达不了命名/错误处理这类偏好。

## 关键文件

- `CLAUDE.md` — 告知层：编程规范（Claude 启动时自动读取）。
- `.claude/settings.json` — 声明 `PostToolUse` hook。
- `.claude/hooks/post-edit.mjs` — **强制层**：Claude 每次 `Edit/Write/MultiEdit` 后，自动对该文件跑 `prettier --write` + `eslint --fix`，并把无法自动修复的问题透出给 Claude。
- `eslint.config.js` / `.prettierrc.json` / `tsconfig.json` — 工具规则。

## 使用

```bash
pnpm install      # 安装依赖
pnpm verify       # typecheck + lint + test，提交前必跑
pnpm test         # 仅测试
pnpm lint:fix     # 全量 lint 修复
pnpm format       # 全量格式化
```

> 提交（`git commit`）时会自动触发 husky pre-commit：lint-staged 对暂存文件跑 `prettier` + `eslint --fix`；存在无法自动修复的问题会**阻止提交**。

## 验证实验：亲眼看到约束生效

在**本目录**用 Claude Code 打开本项目后（这样它才能读到本项目的 `CLAUDE.md` 和 hook）：

1. 让 Claude 在 `src/math.ts` 里新增一个**故意不合规**的函数，例如：

   > 在 src/math.ts 加一个函数 `bad(a:any){ const x=1; return a }`

2. 观察会发生什么：
   - **hook 触发**：终端会出现 `[hook] prettier + eslint --fix 已处理: src/math.ts`。
   - **格式被自动修正**：缩进/分号/引号被 Prettier 改正。
   - **规则被透出**：`any`、未用变量 `x` 无法自动修复，eslint 报错会回传给 Claude，Claude 会自行改成合规写法。
   - **CLAUDE.md 生效**：Claude 会主动用显式类型、自定义错误类等规范写法。

如果想让 lint 失败**阻断** Claude 写入（而非只提示），把 `.claude/hooks/post-edit.mjs` 末尾的 `process.exit(0)` 改为按 `eslint.status` 退出即可。

## 怎么扩展约束

- **新增格式/规则偏好** → 写进 `.prettierrc.json` / `eslint.config.js`（可被工具强制）。
- **新增无法 lint 的规范**（命名、架构、错误处理） → 写进 `CLAUDE.md`。
- **接入 pre-commit / CI** → ✅ 已接入：husky pre-commit（`.husky/pre-commit`）经 lint-staged 对暂存文件跑 `prettier` + `eslint --fix`；GitHub Actions（`.github/workflows/ci.yml`）在 push/PR 上跑 `pnpm verify`。
