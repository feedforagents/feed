export function bigIntSqrt(n: bigint): bigint {
  if (n < 0n) throw new RangeError(`bigIntSqrt of negative value ${n}`);
  if (n === 0n) return 0n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}
