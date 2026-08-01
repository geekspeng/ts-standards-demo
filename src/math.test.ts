import { describe, it, expect } from 'vitest';
import { add, divide, sum, DivisionByZeroError } from './math';

describe('add', () => {
  it('两数相加返回和', () => {
    expect(add(1, 2)).toBe(3);
  });

  it('处理负数', () => {
    expect(add(-1, -2)).toBe(-3);
  });
});

describe('divide', () => {
  it('正常除法', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('除数为零抛出 DivisionByZeroError', () => {
    expect(() => divide(1, 0)).toThrow(DivisionByZeroError);
  });
});

describe('sum', () => {
  it('数组求和', () => {
    expect(sum([1, 2, 3, 4])).toBe(10);
  });

  it('空数组返回 0（边界）', () => {
    expect(sum([])).toBe(0);
  });
});
