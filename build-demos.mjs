import { execFileSync } from 'node:child_process';
import { readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const projects = { sever: 'mk-demo', luma: 'aurum-demo', puls: 'morkov-demo' };
// Puls has its own schedule picker but lacks the shared contact and preview steps.
const booking = await readFile(join(root, '..', projects.sever, 'Booking.tsx'), 'utf8');
const preview = booking.match(/\{step === 2 && \([\s\S]*?(?=<\/form>)/)?.[0];
if (!preview) throw Error('Missing demo preview steps');

for (const [slug, folder] of Object.entries(projects)) {
  const cwd = join(root, '..', folder);
  const outDir = join(root, 'dist', 'demo', slug);
  const run = (bin, ...args) => execFileSync(process.execPath,
    [join(cwd, 'node_modules', bin), ...args], { cwd, stdio: 'inherit' });
  run('typescript/bin/tsc', '--noEmit');
  await build({
    root: cwd, base: `/demo/${slug}/`, build: { outDir, emptyOutDir: true },
    plugins: [{
      name: 'demo-preview',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/Booking.tsx')) return;
        if (slug === 'puls' && !code.includes('{step === 2 &&'))
          code = code.replace('</form>', preview + '</form>');
        return code.replace(/<section className="reviews">[\s\S]*?<\/section>/, '')
          .replace('Оставить заявку', 'Показать заявку')
          .replace('Заявка принята (демо)', 'Предпросмотр заявки')
          .replace('Заявки не отправляются.', 'Заявки не отправляются и не сохраняются.');
      },
    }],
  });
  // Only the root Netlify rules apply to the combined deployment.
  await unlink(join(outDir, '_redirects'));
}