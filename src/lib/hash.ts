/** Empreinte entière, positive et stable d'une chaîne (FNV-1a 32 bits). */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(value)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
