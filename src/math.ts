/**
 * 示例数学工具。演示编码规范要点：
 * - 显式参数/返回值类型
 * - 纯函数 + readonly 入参
 * - 自定义错误类型（错误处理规范）
 * - JSDoc 注释
 */

/** 除数为零时抛出。演示「自定义 Error 子类」规范。 */
export class DivisionByZeroError extends Error {
  constructor(message = '除数不能为零') {
    super(message);
    this.name = 'DivisionByZeroError';
  }
}

/**
 * 两数相加。
 * @param a 加数
 * @param b 加数
 * @returns 和
 */
export function add(a: number, b: number): number {
  return a + b;
}

/**
 * 除法。除数为零抛 {@link DivisionByZeroError}。
 */
export function divide(a: number, b: number): number {
  if (b === 0) {
    throw new DivisionByZeroError();
  }
  return a / b;
}

/**
 * 数组求和。入参用 `readonly` 表明不会被修改。
 */
export function sum(numbers: readonly number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}
