import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { torrentio } from '../src/routes/Addons/torrentio.ts';

const source = resolve(process.argv[2] || 'build');
const target = resolve('docs/stremio');
if (!existsSync(join(source, 'index.html'))) {
    throw new Error('Compila Stremio Web con pnpm run build prima di aggiornare il sito.');
}
const defaults = JSON.parse(readFileSync('src/core/defaultAddons.json', 'utf8'));
if (!defaults.some(({ transportUrl }) => transportUrl === torrentio.manifestUrl)) {
    throw new Error('La configurazione di Torrentio Italia è diversa dal link generato.');
}
cpSync(source, target, {
    recursive: true,
    filter: (file) => !file.endsWith('.map'),
});

// Webpack stores each generated bundle under its source commit.
for (const name of readdirSync(target)) {
    if (/^[0-9a-f]{40}$/.test(name) && !existsSync(join(source, name)) && existsSync(join(target, name, 'scripts', 'main.js'))) {
        rmSync(join(target, name), { recursive: true });
    }
}
writeFileSync('docs/torrentio.js', 'export const manifest = ' + JSON.stringify(torrentio.manifestUrl) + ';\n');
