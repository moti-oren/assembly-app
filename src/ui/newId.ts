/** An id no other window or visit has given out: what is kept in storage is told apart by it. */
export function newId(): string {
  // Only a secure page has randomUUID; the app is also opened over plain HTTP on a local network.
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join(
    '-'
  );
}
