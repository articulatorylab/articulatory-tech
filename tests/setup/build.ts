// Builds the site once into a temp folder and hands its path to the tests: inject('outDir').
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext { outDir: string }
}

export default function setup(project: TestProject) {
  const out = mkdtempSync(join(tmpdir(), 'site-build-'));
  execFileSync('npx', ['astro', 'build', '--outDir', out, '--silent'], { cwd: resolve(__dirname, '../..'), stdio: 'pipe' });
  project.provide('outDir', out);
  return () => rmSync(out, { recursive: true, force: true });
}
