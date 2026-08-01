# ts-standards-demo

演示如何用 **Claude Code 约束 TypeScript 编程规范**——CLAUDE.md 告知 + 三层强制（编辑 → 提交 → CI），从「AI 写代码」到「合并入主干」越往后越硬。

## 强制流水线

```
① Claude 编辑代码
   └─ PostToolUse hook（.claude/hooks/post-edit.mjs）
        prettier --write + eslint --fix
        → 能修的自动修；修不掉的（any/未用变量）透出给 Claude 自纠
                ↓
② git commit
   └─ husky pre-commit → lint-staged（.husky/pre-commit）
        对暂存文件再过一遍 prettier + eslint --fix
        → 仍存在无法修复的问题则【阻断提交】
                ↓
③ git push / 开 PR
   └─ GitHub Actions CI（.github/workflows/ci.yml）
        pnpm verify（typecheck + lint + test）
        → 失败则 CI 标红，PR 不让合并
```

## 约束层级

**校验「什么」**（每个工具各管一摊，互不重叠）：

| 工具                           | 校验对象                                        | 配置               |
| ------------------------------ | ----------------------------------------------- | ------------------ |
| [CLAUDE.md](./CLAUDE.md)       | 命名/错误处理/架构偏好（无法 lint 的）          | `CLAUDE.md`        |
| [Prettier](./.prettierrc.json) | 格式：缩进/引号/行宽/换行                       | `.prettierrc.json` |
| [ESLint](./eslint.config.js)   | 规则：`any`/未用变量/`==`/`console`             | `eslint.config.js` |
| [tsc](./tsconfig.json)         | 类型安全：`strict` + `noUncheckedIndexedAccess` | `tsconfig.json`    |
| [Vitest](./src/math.test.ts)   | 行为正确性                                      | `*.test.ts`        |

**在「何时」强制**：

| 时机          | 机制                       | 行为                         |
| ------------- | -------------------------- | ---------------------------- |
| Claude 编辑后 | `.claude` PostToolUse hook | 自动修复 + 把错误透出        |
| `git commit`  | husky + lint-staged        | 自动修复；失败则阻断提交     |
| `push` / `PR` | GitHub Actions CI          | 全量 `pnpm verify`，失败标红 |

> CLAUDE.md 负责**约定**（无法 lint 的规则），ESLint/Prettier/tsc 负责**兜底强制**（可检查的规则）。两者缺一不可：只靠 CLAUDE.md 偶尔会漏；只靠工具又表达不了命名/错误处理这类偏好。

## 关键文件

**告知层**

- [`CLAUDE.md`](./CLAUDE.md) — 编程规范（Claude 启动时自动读取）。

**强制层**

- `.claude/settings.json` — 声明 `PostToolUse` hook。
- `.claude/hooks/post-edit.mjs` — Claude 每次 `Edit/Write/MultiEdit` 后，对该文件跑 `prettier --write` + `eslint --fix`，把无法自动修复的问题透出给 Claude；始终退出 0（不阻断，只提示）。
- `.husky/pre-commit` — `pnpm exec lint-staged`，提交时对暂存文件跑 prettier + eslint。
- `package.json` 的 `lint-staged` 字段 — 定义提交时按文件类型执行的任务。
- `.github/workflows/ci.yml` — push/PR 上跑 `pnpm verify`。

**规则层**

- `eslint.config.js` / `.prettierrc.json` / `tsconfig.json` — 各工具的具体规则。

**示例代码**

- `src/math.ts`（`add`/`divide`/`sum` + `DivisionByZeroError`）、`src/math.test.ts`、`src/index.ts`。

## 使用

```bash
pnpm install      # 安装依赖（同时经 prepare 脚本装好 husky 钩子）
pnpm verify       # typecheck + lint + test，提交前/CI 跑的就是它
pnpm test         # 仅测试
pnpm lint:fix     # 全量 lint 修复
pnpm format       # 全量格式化
```

> 提交时 husky pre-commit 会自动跑：lint-staged 对暂存文件跑 `prettier --write` + `eslint --fix`，存在无法自动修复的问题会**阻止提交**。CI 在 push/PR 上再跑一遍 `pnpm verify`。

## 验证实验：亲眼看到约束生效

用 Claude Code 在**本目录**打开本项目（这样它才读得到本项目的 `CLAUDE.md` 与 hook）：

**实验 A — 编辑时自纠（①层）**

1. 让 Claude 在 `src/math.ts` 加一个故意不合规的函数：

   > 在 src/math.ts 加一个函数 `bad(a:any){ const x=1; return a }`

2. 观察会发生什么：
   - **hook 触发**：终端出现 `[hook] prettier + eslint --fix 已处理: src/math.ts`。
   - **格式被自动修正**：缩进/分号/引号被 Prettier 改正。
   - **规则被透出**：`any`、未用变量 `x` 无法自动修复，eslint 报错回传给 Claude，Claude 会自行改成合规写法。
   - **CLAUDE.md 生效**：Claude 会主动用显式类型、自定义错误类等规范写法。

**实验 B — 提交时阻断（②层）**

1. 手动新建一个不合规文件并暂存：

   ```bash
   echo 'export const leak: any = "bad";' > src/bad.ts && git add src/bad.ts
   ```

2. 尝试提交：

   ```bash
   git commit -m "test: 故意不合规"
   ```

3. 结果：husky pre-commit 跑 eslint --fix 失败（`any` 无法自动修）→ **提交被中止**，并打印 `@typescript-eslint/no-explicit-any` 报错。改成合规写法后才能提交。

> 想让 ①层也「阻断」而非只提示：把 `.claude/hooks/post-edit.mjs` 末尾的 `process.exit(0)` 改为按 `eslint.status` 退出即可。

## 怎么扩展约束

- **新增可检查的规则/格式偏好** → 写进 `eslint.config.js` / `.prettierrc.json`（自动被三层流水线复用）。
- **新增无法 lint 的规范**（命名、架构、错误处理） → 写进 `CLAUDE.md`。
- **提交信息也要约束** → 加 husky `commit-msg` 钩子校验 Conventional Commits。
- **加覆盖率门槛** → CI 里跑 `vitest run --coverage` 并设阈值。
