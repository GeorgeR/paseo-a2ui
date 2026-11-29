export function dropIndex(centers: (number | undefined)[], from: number, offset: number): number {
  const origin = centers[from];
  if (origin === undefined || offset === 0) return from;
  const step = offset > 0 ? 1 : -1;
  let index = from;
  for (let next = from + step; next >= 0 && next < centers.length; next += step) {
    const center = centers[next];
    if (center === undefined || step * (origin + offset - center) < 0) break;
    index = next;
  }
  return index;
}
