import { execFileSync } from 'node:child_process';
import { unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const projects = { sever: 'mk-demo', luma: 'aurum-demo', puls: 'morkov-demo' };
for (const [slug, folder] of Object.entries(projects)) {
  const cwd = join(root, '..', folder);
  const outDir = join(root, 'dist', 'demo', slug);
  const run = (bin, ...args) => execFileSync(process.execPath,
    [join(cwd, 'node_modules', bin), ...args], { cwd, stdio: 'inherit' });
  run('typescript/bin/tsc', '--noEmit');
  run('vite/bin/vite.js', 'build', '--base', `/demo/${slug}/`, '--outDir', outDir);
  // Only the root Netlify rules apply to the combined deployment.
  await unlink(join(outDir, '_redirects'));
}