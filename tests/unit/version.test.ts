import { describe, test, expect } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readServerVersion, SERVER_VERSION } from '../../server/utils/version.js';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const manifest = JSON.parse(readFileSync(new URL('../../manifest.json', import.meta.url), 'utf8'));

describe('server version', () => {
  test('SERVER_VERSION matches package.json', () => {
    expect(SERVER_VERSION).toBe(pkg.version);
  });

  test('manifest.json version matches package.json', () => {
    expect(manifest.version).toBe(pkg.version);
  });

  test('finds package.json from a compiled-bundle depth (dist/server/utils)', () => {
    const root = mkdtempSync(join(tmpdir(), 'bq-version-'));
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'blockchain-query', version: '9.8.7' }));
    const deep = join(root, 'dist', 'server', 'utils');
    mkdirSync(deep, { recursive: true });
    expect(readServerVersion(deep)).toBe('9.8.7');
  });

  test('skips package.json files that belong to other packages', () => {
    const root = mkdtempSync(join(tmpdir(), 'bq-version-'));
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'blockchain-query', version: '1.2.3' }));
    const nested = join(root, 'node_modules', 'other');
    mkdirSync(nested, { recursive: true });
    writeFileSync(join(nested, 'package.json'), JSON.stringify({ name: 'other', version: '5.0.0' }));
    expect(readServerVersion(nested)).toBe('1.2.3');
  });

  test('falls back when no package.json is found', () => {
    const root = mkdtempSync(join(tmpdir(), 'bq-version-none-'));
    expect(readServerVersion(root)).toBe('0.0.0-unknown');
  });
});
