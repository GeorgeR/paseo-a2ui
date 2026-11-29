export interface RowBounds {
  top: number;
  bottom: number;
}

export function clampDragOffset(rows: (RowBounds | undefined)[], from: number, offset: number): number {
  const first = rows[0];
  const last = rows[rows.length - 1];
  const row = rows[from];
  if (!first || !last || !row) return 0;
  return Math.max(first.top - row.top, Math.min(offset, last.bottom - row.bottom));
}

export function dropIndex(rows: (RowBounds | undefined)[], from: number, offset: number): number {
  const origin = rows[from];
  if (!origin || offset === 0) return from;
  const center = (origin.top + origin.bottom) / 2 + offset;
  const step = offset > 0 ? 1 : -1;
  let index = from;
  for (let next = from + step; next >= 0 && next < rows.length; next += step) {
    const row = rows[next];
    if (!row || step * (center - (row.top + row.bottom) / 2) < 0) break;
    index = next;
  }
  return index;
}
