// Copyright (C) 2017-2026 Smart code 203358507

const providers = [
    'yts', 'eztv', 'rarbg', '1337x', 'thepiratebay', 'kickasstorrents', 'torrentgalaxy',
    'magnetdl', 'horriblesubs', 'nyaasi', 'tokyotosho', 'anidex', 'rutor', 'rutracker',
    'comando', 'bludv', 'torrent9', 'ilcorsaronero', 'mejortorrent', 'wolfmax4k',
    'cinecalidad', 'besttorrents',
];

const source = `https://torrentio.strem.fun/providers=${providers.join(',')}|language=italian`;
const host = 'torrentioita.stremio-italia.eu';

export const torrentio = {
    name: 'Torrentio 🇮🇹',
    host,
    manifestUrl: `https://${host}/oResults=false/${btoa(source)}/manifest.json`,
};
