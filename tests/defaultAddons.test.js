const defaults = require('../src/core/defaultAddons.json');
const receivesWatchActivity = require('../src/components/AddonDetailsModal/receivesWatchActivity');

describe('Italian guest profile', () => {
    test('presets have distinct public HTTPS endpoints and need no user credentials', () => {
        const urls = defaults.map(({ transportUrl }) => transportUrl);
        expect(new Set(urls).size).toBe(urls.length);
        for (const { transportUrl, manifest } of defaults) {
            const url = new URL(transportUrl);
            expect(url.protocol).toBe('https:');
            expect(url.username + url.password + url.search + url.hash).toBe('');
            expect(url.pathname.endsWith('/manifest.json')).toBe(true);
            expect(manifest.behaviorHints?.configurationRequired).toBeFalsy();
            expect(manifest.behaviorHints?.adult).toBeFalsy();
            expect(receivesWatchActivity(manifest)).toBe(false);
        }
    });

    test('both Torrentio presets are retained even though their manifest IDs match', () => {
        const presets = defaults.filter(({ manifest }) => manifest.id === 'com.stremio.torrentio.addon');
        expect(presets).toHaveLength(2);
        const italian = presets.find(({ transportUrl }) => transportUrl.startsWith('https://torrentioita.stremio-italia.eu/'));
        const [, setting, encoded] = new URL(italian.transportUrl).pathname.split('/');
        expect(setting).toBe('oResults=false');
        const [providers, language] = Buffer.from(encoded, 'base64').toString('utf8').split('|');
        expect(providers.startsWith('https://torrentio.strem.fun/providers=')).toBe(true);
        expect(providers.split(',')).toHaveLength(22);
        expect(language).toBe('language=italian');
    });
});
