import { cpSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const source = resolve(process.argv[2] || 'build');
if (!existsSync(join(source, 'index.html'))) {
    throw new Error('Compila Stremio Web con pnpm run build prima di aggiornare il sito.');
}
cpSync(source, 'docs/stremio', {
    recursive: true,
    filter: (file) => !file.endsWith('.map'),
});
