// Chemin courant renvoyé par le usePathname de next/navigation, simulé dans vitest.setup.ts.
const DEFAULT_PATHNAME = "/fr";

let current = DEFAULT_PATHNAME;

export function setPathname(pathname: string) {
  current = pathname;
}

export function currentPathname() {
  return current;
}

export function resetPathname() {
  current = DEFAULT_PATHNAME;
}
