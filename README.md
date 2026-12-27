# Stremio Web Italia

[Guarda nel browser](https://sanciopanza88.github.io/stremio-web-italia/) · [Apri Stremio Web](https://sanciopanza88.github.io/stremio-web-italia/stremio/) · [Gestisci addon](https://sanciopanza88.github.io/stremio-web-italia/stremio/#/addons)

Versione indipendente di [Stremio Web 6.3.2](https://github.com/Stremio/stremio-web/tree/6396c4ca9a843a27a15459abc8bcca665d8f59b8) con interfaccia iniziale in italiano e addon preinstallati per gli ospiti. Vedi anche il [README originale](README.upstream.md), la [licenza GPL-2.0](LICENSE.md) e i [crediti dei film](CREDITS.md).

## Guarda nel browser

- Dalla home scegli **Riproduci** per vedere un corto di Blender. **Apri video** accetta anche file locali e link diretti HTTPS in un formato supportato dal browser.
- Apri **Stremio Web** per esplorare gli altri cataloghi. Da **Cerca** puoi trasferire la ricerca a Stremio. Per avviare subito un video scegli una fonte HTTPS compatibile.
- Il lettore dipende dai formati audio e video del dispositivo e dalle autorizzazioni della sorgente. GitHub Pages serve file statici. Per riprodurre torrent e alcuni formati è necessario un server compatibile, come [Stremio Service](https://www.stremio.com/downloads), raggiungibile dal dispositivo.

## Addon per gli ospiti

Al primo avvio di Stremio Web il sito aggiunge le configurazioni pubbliche del [Gist di riferimento](https://gist.github.com/qwertyuiop8899/cec540ca1727860a0d48e1a7d384a5a8) disponibili in [defaultAddons.json](src/core/defaultAddons.json). Si può aprire **Addon → Gestisci addon** per rimuoverle. La rimozione viene ricordata dal browser. I profili autenticati e quelli bloccati sono esclusi dall'installazione automatica.

| Servizio | Configurazione |
| --- | --- |
| Torrentio | Preset italiano del Gist con 5 provider e filtri di qualità |
| Torrentio ITA | Link italiano con 22 provider e `oResults=false` |
| MediaFusion | Configurazione pubblica ElfHosted |
| StreamViX | Istanza attuale su `streamvix.stremio-italia.eu` |
| OpenSubtitles v3 | Già incluso in Stremio, senza aggiungere duplicati |
| IlCorsaroViola, ToastFlix, TOP X, TvVoo, Anime Kitsu | Manifest pubblici |
| Toast Translator | Catalogo Cinemeta in italiano, visibile come Cinemeta 🇮🇹 |
| AIO Metadata | Incluso. Per i cataloghi occorre [configurarlo](https://aiometadatafortheweak.nhyira.dev/configure) |
| EasyStreams | Il browser tenta l'installazione se il manifest risponde e supera i controlli. Un errore non blocca l'avvio |
| [TOP Streaming](https://top-streaming.stream/configure?lang=it), [AIOStreams](https://aiostreams.elfhosted.com/), [OMG TV](https://github.com/mccoy88f/OMG-Premium-TV) | Richiedono configurazioni individuali. I collegamenti sono nel pannello Addon della home |

Per aggiungere una configurazione personale, genera il link nel servizio e incollalo in **Gestisci addon → Aggiungi addon**. Per ottenere il link originale di Torrentio ITA scegli **Genera Link → Copia** in Stremio oppure **Link Torrentio ITA** nel pannello della home. Le guide, i gestori dell'account e MediaflowProxy restano risorse esterne.

I servizi esterni possono ricevere l'indirizzo IP, i termini delle ricerche e gli identificativi dei titoli consultati. La disponibilità degli addon e dei singoli flussi dipende dai rispettivi gestori. La home salva la lista e il punto di ripresa nel browser. Pubblica solo configurazioni prive di dati personali, chiavi o password. Usa contenuti per cui hai i diritti di visione.

## GitHub Pages

Il sito viene pubblicato dalla radice di `gh-pages`, che contiene una copia della cartella `docs` del ramo `main`. La cartella contiene la home e la versione compilata di Stremio sotto `stremio/`. Per provare il sito in locale esegui `python3 -m http.server 3000 --bind 127.0.0.1 --directory docs` e apri [localhost](http://127.0.0.1:3000/).

Per ricompilare da un clone Git usa Node.js 24 e pnpm 11. Il percorso del pacchetto compilato dipende dal commit corrente, quindi registra prima le modifiche a `src`.

```sh
pnpm install --frozen-lockfile
pnpm test --runInBand
pnpm run lint
pnpm run build
node scripts/stage-site.mjs
```

Il comando finale aggiorna `docs/stremio` e il link condiviso in `docs/torrentio.js`. Dopo aver registrato e inviato le modifiche a `main`, pubblica il contenuto di `docs` dal commit verificato con i seguenti comandi. Il push conserva la cronologia del ramo di pubblicazione.

```sh
git fetch origin main gh-pages
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" &&
site=$(git commit-tree HEAD:docs -p origin/gh-pages -m "Publish $(git rev-parse --short HEAD)") &&
git push origin "$site:refs/heads/gh-pages"
```
