import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

function findUp(start: string): string | null {
  let dir = resolve(start);
  for (let i = 0; i < 8; i++) {
    if (existsSync(join(dir, "content")) && existsSync(join(dir, "data", "bible"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

let cachedRoot: string | undefined;

/**
 * Resolves the monorepo root containing `content/` and `data/` reliably whether
 * invoked from repo root, `apps/web/`, Vitest, or a bundled SSR server build.
 */
export function resolveRepoRoot(): string {
  if (cachedRoot) return cachedRoot;
  const start = typeof import.meta.dirname === "string" ? import.meta.dirname : process.cwd();
  cachedRoot = findUp(start) ?? findUp(process.cwd()) ?? process.cwd();
  return cachedRoot;
}
