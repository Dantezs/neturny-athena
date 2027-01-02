export function validateXpPageLimit(limit: number): void {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error('Invalid ledger page limit');
  }
}
