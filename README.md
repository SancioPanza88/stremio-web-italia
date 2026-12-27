# Stremio Web Italia

Versione indipendente di [Stremio Web 6.3.2](https://github.com/Stremio/stremio-web/tree/6396c4ca9a843a27a15459abc8bcca665d8f59b8) con un collegamento facoltativo a Torrentio Italia. Licenza [GPL-2.0](LICENSE.md). Il [README del progetto originale](README.upstream.md) è incluso.

## Addon

In **Addon → Aggiungi addon** seleziona **Genera Link** accanto a Torrentio 🇮🇹. Puoi copiarlo con **Copia** o aprire la scheda e confermare con **Aggiungi → Installa**. Con l'interfaccia inglese le voci sono **Add addon → Generate link → Add → Install**. Il link conserva la configurazione italiana e i 22 provider in `src/routes/Addons/torrentio.ts`. Dopo l'installazione Stremio può inviare all'addon gli identificativi dei titoli cercati. Le fonti torrent richiedono un servizio di streaming Stremio compatibile.

## Sviluppo

Il sito statico in `docs` viene pubblicato da GitHub Pages dal ramo `main`. Per provarlo esegui `python3 -m http.server 3000 --bind 127.0.0.1 --directory docs` e apri [localhost](http://127.0.0.1:3000/).

Per ricompilare l'app in `docs/stremio` da un checkout Git usa Node.js 22+ e pnpm 11+.

```sh
pnpm install --frozen-lockfile
pnpm test --runInBand
pnpm run lint
pnpm run build
node scripts/stage-site.mjs
```
