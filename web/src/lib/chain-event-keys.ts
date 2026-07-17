export interface ChainEventKey {
  transactionHash: string;
  logIndex: number;
}

export function chainEventKey(event: ChainEventKey) {
  return `${event.transactionHash.toLowerCase()}:${event.logIndex}`;
}

export function missingCanonicalEvents<T extends ChainEventKey>(stored: T[], canonicalKeys: Iterable<string>) {
  const keys = new Set(canonicalKeys);
  return stored.filter((event) => !keys.has(chainEventKey(event)));
}
