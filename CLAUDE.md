# CLAUDE.md — 项目编程规范

> 这是 Claude Code 的「告知层」约束。Claude 启动时自动读取并遵守本文件。
> **可被工具校验**的规则交给 ESLint/Prettier/tsc（由 `.claude/settings.json` 的 PostToolUse hook 在每次改动后自动执行）；
> **无法被工具校验**的规则（命名、错误处理、架构偏好）写在这里。

## 语言与类型

- 严格使用 TypeScript（`strict: true`）。**禁止 `any`**，必要时用 `unknown` 并显式收窄。
- 函数的参数与返回值**必须显式标注类型**，不要依赖推断。
- 描述对象形状用 `interface`；联合/交叉/工具类型用 `type`。
- 集合入参尽量用 `readonly T[]` / `ReadonlyArray<T>`，避免在函数内修改入参。

## 命名

- 变量、函数：`camelCase`
- 类型、接口、类：`PascalCase`
- 真正不可变的配置常量：`UPPER_SNAKE_CASE`
- 布尔变量以 `is/has/should` 开头：`isEnabled`、`hasError`
- 文件名：小写并与导出同名（如 `math.ts` 导出 `math` 相关内容）

## 错误处理

- **不要 throw 字符串或字面量**；抛出自定义 `Error` 子类（参考 `src/math.ts` 的 `DivisionByZeroError`）。
- 可预期的业务错误用特定错误类型，便于调用方 `instanceof` 区分。
- 不要用空 `catch` 吞异常；至少要记录或重新抛出。

## 格式（由 Prettier 强制，这里仅说明）

- 2 空格缩进、单引号、行宽 100、末尾逗号、LF 换行。
- **不要手动调格式**——交给 Prettier/hook，你只管把逻辑写对。

## 测试

- 每个**公开函数**必须有 vitest 测试；测试文件与源码同目录，命名 `*.test.ts`。
- 覆盖：正常路径 + 边界值 + 错误路径（如除零）。

## 提交前自检

- 必须通过：`pnpm verify`（= `typecheck && lint && test`）。
- 提交信息用 Conventional Commits：`feat:` / `fix:` / `docs:` / `refactor:` / `test:` / `chore:`。

## 依赖与范围

- **新增任何依赖前先询问确认**，区分 `dependencies` 与 `devDependencies`（构建/测试/lint 一律 dev）。
- 不要引入新框架/库来解决能用现有工具解决的问题。
- 不要添加未被要求的功能（YAGNI），不要顺手重构无关代码。
- 不要为消除告警而关闭 ESLint 规则；确需 `eslint-disable` 时必须附理由。

## 项目结构

- `src/` 源码，`*.test.ts` 紧邻被测文件。
- 入口统一从 `src/index.ts` 再导出。
