/**
 * Where a key moves the focus along a row of bits, the top bit on the left; null when it is not a
 * move along it.
 */
export function bitMove(key: string, bit: number, width: number): number | null {
  const top = width - 1;
  const moves: Record<string, number> = {
    ArrowLeft: Math.min(top, bit + 1),
    ArrowRight: Math.max(0, bit - 1),
    Home: top,
    End: 0
  };
  return moves[key] ?? null;
}
