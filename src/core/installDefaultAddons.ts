// Copyright (C) 2017-2026 Smart code 203358507

import defaults from './defaultAddons.json';
import receivesWatchActivity from '../components/AddonDetailsModal/receivesWatchActivity';

const easyStreams = 'https://easystreams.realbestia.com/manifest.json';
const storageKey = 'stremio-web-italia.guest-defaults';

type Preset = {
    transportUrl: string,
    manifest: Pick<AddonManifest, 'id' | 'name' | 'version' | 'resources' | 'behaviorHints' | 'types'>,
};

const getProfile = async (core: CoreTransport) => ((await core.getState('ctx')) as Ctx).profile;
const isGuest = (profile: Profile) => profile.auth === null && !profile.addonsLocked;

export async function installDefaultAddons(core: CoreTransport, firstVisit: boolean) {
    // Core init is complete but the UI is still gated, so the profile cannot change mid-install.
    const profile = await getProfile(core);
    if (!isGuest(profile)) return;

    if (firstVisit) {
        await core.dispatch({
            action: 'Ctx',
            args: { action: 'UpdateSettings', args: { ...profile.settings, interfaceLanguage: 'it-IT' } },
        }).catch(() => console.warn('Could not set the initial guest language'));
    }

    const history: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const seen = new Set<string>(Array.isArray(history) ? history : []);
    const installed = new Set(profile.addons.map((addon) => addon.transportUrl));
    const remember = (url: string) => {
        seen.add(url);
        localStorage.setItem(storageKey, JSON.stringify(Array.from(seen)));
    };

    const install = async ({ transportUrl, manifest }: Preset) => {
        // Different configurations can share a manifest id, especially Torrentio.
        if (seen.has(transportUrl)) return;
        if (installed.has(transportUrl)) {
            remember(transportUrl);
            return;
        }
        if (!Array.isArray(manifest.resources) || receivesWatchActivity(manifest) ||
            manifest.behaviorHints?.configurationRequired || manifest.behaviorHints?.adult) return;
        const addon = { transportUrl, manifest, flags: { official: false, protected: false } };
        await core.dispatch({ action: 'Ctx', args: { action: 'InstallAddon', args: addon } });
        const updated = await getProfile(core);
        if (updated.addons.some((a) => a.transportUrl === transportUrl)) remember(transportUrl);
    };

    for (const preset of defaults) {
        try {
            await install(preset);
        } catch {
            console.warn('Could not install guest addon', preset.manifest.name);
        }
    }

    // Some networks cannot retrieve EasyStreams. Keep that request off the critical path.
    if (seen.has(easyStreams)) return;
    if (installed.has(easyStreams)) return remember(easyStreams);
    void fetch(easyStreams, { credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(7000) })
        .then(async (response) => {
            if (!response.ok) return;
            const manifest: AddonManifest = await response.json();
            if (!manifest.id || !manifest.version || !/easy\s*streams/i.test(manifest.name) ||
                !Array.isArray(manifest.types) || !Array.isArray(manifest.resources) ||
                !manifest.resources.every((r) => ['stream', 'catalog', 'meta', 'subtitles']
                    .includes(typeof r === 'string' ? r : r.name))) return;
            const current = await getProfile(core);
            if (!isGuest(current) || current.addons.some((a) => a.transportUrl === easyStreams)) return;
            await install({ transportUrl: easyStreams, manifest });
        })
        .catch(() => { /* An unreachable manifest can be retried on the next visit. */ });
}
