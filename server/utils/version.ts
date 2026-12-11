/**
 * Server version, read from package.json at runtime so serverInfo always
 * matches the released package (and the .mcpb manifest, which is bumped with it).
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PACKAGE_NAME = 'blockchain-query';
const FALLBACK_VERSION = '0.0.0-unknown';

/**
 * Walk up from this file to the project's package.json. The depth differs
 * between source (server/utils/) and the compiled bundle (dist/server/utils/),
 * so look for the first package.json whose name is ours.
 */
export function readServerVersion(startDir: string = dirname(fileURLToPath(import.meta.url))): string {
  let dir = startDir;
  for (let i = 0; i < 5; i++) {
    try {
      const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as {
        name?: unknown;
        version?: unknown;
      };
      if (pkg.name === PACKAGE_NAME && typeof pkg.version === 'string') {
        return pkg.version;
      }
    } catch {
      // No (readable) package.json here; keep walking up.
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return FALLBACK_VERSION;
}

export const SERVER_VERSION = readServerVersion();
