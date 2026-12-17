export function updateHit(data: unknown[] | null | undefined): boolean {
  return Array.isArray(data) && data.length > 0;
}
