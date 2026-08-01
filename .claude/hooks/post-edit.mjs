#!/usr/bin/env node
// PostToolUse hook：Claude 每次 Edit/Write/MultiEdit 后自动「格式化 + lint 修复」改动的文件。
//
// 这是「强制层」——和 CLAUDE.md（告知层）配合，形成闭环：
//   CLAUDE.md 告诉 Claude 该怎么写；本 hook 保证即使 Claude 漏了，工具会兜底修一遍。
//
// 设计要点：
// - 读取 stdin 拿到 Claude 刚改的文件路径（PostToolUse 事件 JSON）。
// - 只处理 JS/TS 文件，避免对配置文件乱跑。
// - 优先用本地 node_modules/.bin 里的 prettier/eslint（快且版本一致），没有则退回 PATH。
// - 永远以 0 退出，不阻塞 Claude；要让 lint 失败阻断写入，可在末尾改为按 eslint 状态退出。
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// 1. 解析 hook 事件（Claude Code 把 JSON 经 stdin 传入）
let event;
try {
  event = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0); // 解析失败就静默放行
}

const file = event?.tool_input?.file_path ?? event?.tool_input?.path;
if (!file || !/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(file)) {
  process.exit(0); // 非 JS/TS 文件，跳过
}

// 2. 解析二进制：优先本地依赖
const proj = process.env.CLAUDE_PROJECT_DIR ?? '.';
const resolveBin = (name) => {
  const local = join(proj, 'node_modules', '.bin', name);
  return existsSync(local) ? local : name;
};

// 3. 先格式化，再 lint 修复
spawnSync(resolveBin('prettier'), ['--write', file], { cwd: proj });
const eslint = spawnSync(resolveBin('eslint'), ['--fix', file], { cwd: proj });

// 4. 给 Claude/用户一条反馈，让「约束生效」可见
process.stderr.write(`[hook] prettier + eslint --fix 已处理: ${file}\n`);

// 仍有无法自动修复的问题（如未使用变量、any），把 eslint 输出透出，Claude 会看到并自行修复
if (eslint.status !== 0) {
  process.stderr.write((eslint.stdout?.toString() ?? '') + (eslint.stderr?.toString() ?? ''));
}

process.exit(0);
