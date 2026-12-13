export type Invention = { name: string; emoji: string };
export type Inventor = (
  a: Invention,
  b: Invention,
  beforeRetry?: () => Promise<void>,
) => Promise<Invention>;
export class InventError extends Error {}
export class BusyError extends InventError {}
