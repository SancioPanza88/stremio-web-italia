import { films } from './films.js';
import { manifest } from './torrentio.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const film = id => films.find(item => item.id === id);
const featured = ['Agent', 'Spring', 'Sprite', 'Sintel'].map(film);
const panel = $('#panel');
const player = $('#cinema');
const video = $('video');
let current = 0;
let genre = 'Tutti';
let playing;
let fileURL;

function load(key) {
  try { return JSON.parse(localStorage.getItem('stremio-it.' + key)) || {}; }
  catch { return {}; }
}
function persist(key, value) {
  try { localStorage.setItem('stremio-it.' + key, JSON.stringify(value)); }
  catch { /* Continue in memory if storage is disabled. */ }
}

const saved = load('saved');
const positions = load('progress');
const progress = item => positions[item.id]?.time || 0;
const duration = item => Math.round(item.seconds / 60) + ' min';
const metadata = item => [item.year, duration(item), item.genre].join(' <b>·</b> ');
const playButton = item => `<button class="primary" data-play="${item.id}">${icon('play')}${progress(item) ? 'Riprendi' : 'Riproduci'}</button>`;
const saveLabel = id => icon(saved[id] ? 'check' : 'plus') + (saved[id] ? 'Nella mia lista' : 'La mia lista');
const saveButton = item => `<button class="secondary" data-save="${item.id}" aria-pressed="${!!saved[item.id]}">${saveLabel(item.id)}</button>`;

function showHero(index) {
  current = (index + featured.length) % featured.length;
  const item = featured[current];
  $('#hero-content').innerHTML = `
    <img class="backdrop" src="${item.image}" alt="" fetchpriority="high">
    <div class="featured">
      <div class="eyebrow"><span></span>In primo piano</div>
      <h1>${item.title}</h1>
      ${item.subtitle ? `<div class="subtitle">${item.subtitle}</div>` : ''}
      <div class="metadata">${metadata(item)}</div>
      <p>${item.story}</p>
      <div class="actions">${playButton(item)}${saveButton(item)}
        <button class="round" data-info="${item.id}" aria-label="Informazioni su ${item.title}">${icon('info')}</button>
      </div>
    </div>`;
  $('#dots').innerHTML = featured.map((f, i) =>
    `<button data-index="${i}" aria-label="Mostra ${f.title}" aria-pressed="${i === current}"></button>`
  ).join('');
}

function card(item) {
  const part = Math.min(100, 100 * progress(item) / item.seconds);
  return `<article class="card">
    <button class="cover" data-play="${item.id}" aria-label="Riproduci ${item.title}">
      <img src="${item.image}" alt="" loading="lazy">
      <span class="time">${duration(item)}</span>
      <span class="play-icon">${icon('play')}</span>
      ${part ? `<span class="track"><span style="width:${part}%"></span></span>` : ''}
    </button>
    <div class="caption">
      <button data-info="${item.id}">${item.title}</button>
      <button class="save" data-save="${item.id}" aria-label="La mia lista, ${item.title}" aria-pressed="${!!saved[item.id]}">${icon(saved[item.id] ? 'check' : 'plus')}</button>
    </div>
    <div class="genre">${item.year} · ${item.genre}</div>
  </article>`;
}

function row(title, items) {
  if (!items.length) return '';
  return `<section class="shelf">
    <div class="row-title"><h2>${title}</h2><div class="row-buttons">
      <button data-shift="-1" aria-label="Scorri indietro">${icon('prev')}</button>
      <button data-shift="1" aria-label="Scorri avanti">${icon('next')}</button>
    </div></div>
    <div class="rail">${items.map(card).join('')}</div>
  </section>`;
}

function updateArrows(rail) {
  const buttons = rail.previousElementSibling.querySelector('.row-buttons');
  const end = rail.scrollWidth - rail.clientWidth;
  buttons.hidden = end < 2;
  buttons.firstElementChild.disabled = rail.scrollLeft < 2;
  buttons.lastElementChild.disabled = rail.scrollLeft >= end - 2;
}

function route() {
  const tab = location.hash.slice(1);
  return ['cerca', 'catalogo', 'lista'].includes(tab) ? tab : 'home';
}

function renderRows() {
  const tab = route();
  let html;
  if (tab === 'home') {
    const resume = films.filter(progress).sort((a,b) => positions[b.id].at - positions[a.id].at);
    html = row('Continua a guardare', resume)
      + row('Da vedere ora', ['Spring', 'Llamigos', 'Charge', 'Sprite', 'Sintel', 'Wing', 'Agent'].map(film))
      + row('Altri cortometraggi', ['Steel', 'Bunny', 'Cosmos', 'Coffee', 'Dream'].map(film));
  } else {
    const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
    const query = $('#query').value.trim();
    const text = normalize(query);
    const link = $('#search-stremio');
    link.hidden = tab === 'lista';
    link.href = query ? './stremio/#/search?search=' + encodeURIComponent(query) : './stremio/#/discover';
    link.querySelector('span').textContent = query ? 'Cerca anche su Stremio Web' : 'Esplora film e serie su Stremio Web';
    const results = films.filter(f => (tab !== 'lista' || saved[f.id])
      && (genre === 'Tutti' || f.genre === genre)
      && normalize([f.title,f.genre,f.director,f.subtitle,f.year].join(' ')).includes(text));
    html = results.length ? `<div class="grid">${results.map(card).join('')}</div>`
      : `<div class="empty"><h2>${tab === 'lista' ? 'La tua lista è vuota' : 'Nessun film trovato'}</h2>
      <p>${tab === 'lista' ? 'Usa il pulsante + per salvare un film su questo dispositivo.' : 'Prova un altro titolo o esplora il catalogo.'}</p>
      <button class="secondary" id="reset">Tutti i film</button></div>`;
  }
  $('#rows').innerHTML = html;
  document.querySelectorAll('.rail').forEach(rail => {
    updateArrows(rail);
    rail.addEventListener('scroll', () => updateArrows(rail), { passive: true });
  });
}

function navigate() {
  const tab = route();
  if (player.open) player.close();
  if (panel.open) panel.close();
  $('#hero').hidden = tab !== 'home';
  $('#library').hidden = tab === 'home';
  $('#library h1').textContent = { catalogo: 'Catalogo', lista: 'La mia lista', cerca: 'Cerca' }[tab] || '';
  $('#query').hidden = tab !== 'cerca';
  $('#query').value = '';
  genre = 'Tutti';
  $('#genres').hidden = tab === 'lista';
  document.querySelectorAll('header a[href^="#"]').forEach(a => {
    if (a.hash === '#' + tab) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  $('#genres').innerHTML = ['Tutti', ...new Set(films.map(f => f.genre))]
    .map(g => `<button data-filter="${g}" aria-pressed="${g === genre}">${g}</button>`).join('');
  if (tab === 'home') showHero(current);
  renderRows();
  window.scrollTo(0,0);
  if (tab === 'cerca') $('#query').focus();
}

function dialog(title, body) {
  $('#panel-content').innerHTML = `<h2 id="panel-title">${title}</h2>${body}`;
  panel.showModal();
}

function showInfo(item) {
  dialog(item.title, `<img class="detail" src="${item.image}" alt="">
    <div class="metadata">${metadata(item)}</div>
    <p>${item.story}</p><p>Regia di ${item.director} · <a href="${item.archive}" target="_blank" rel="noopener noreferrer">Fonte ${icon('arrow')}</a></p>
    <div class="actions">${playButton(item)}${saveButton(item)}</div>`);
}

function storeProgress() {
  if (!playing || !Number.isFinite(video.duration)) return;
  if (video.ended || video.currentTime >= video.duration - 5) delete positions[playing.id];
  else if (video.currentTime >= 3) positions[playing.id] = { time: video.currentTime, at: Date.now() };
  else return;
  persist('progress',positions);
}

function openPlayer(title, url, item) {
  if (panel.open) panel.close();
  playing = item;
  $('#playing').textContent = title;
  $('#status').textContent = 'Caricamento del video…';
  $('#playback-actions').innerHTML = item ?
    `<button id="restart">Dall’inizio</button>${saveButton(item)}<a href="${item.archive}" target="_blank" rel="noopener noreferrer">Fonte ${icon('arrow')}</a>` : '';
  player.showModal();
  video.poster = item?.image || '';
  video.src = url;
  video.play().catch(e => {
    if (e.name === 'NotAllowedError') $('#status').textContent = 'Premi ▶ per avviare il video.';
  });
}

video.addEventListener('loadedmetadata', () => {
  if (playing && progress(playing)) video.currentTime = progress(playing);
});
video.addEventListener('waiting', () => { $('#status').textContent = 'Caricamento del video…'; });
video.addEventListener('playing', () => { $('#status').textContent = ''; });
video.addEventListener('error', () => {
  if (player.open) $('#status').innerHTML = 'Video non disponibile o formato non supportato. <button id="retry">Riprova</button>';
});
video.addEventListener('timeupdate', () => {
  if (playing && Math.abs(progress(playing) - video.currentTime) > 5) storeProgress();
});
video.addEventListener('ended', storeProgress);
window.addEventListener('pagehide', storeProgress);
player.addEventListener('close', () => {
  storeProgress();
  video.pause();
  video.removeAttribute('src');
  video.load();
  if (fileURL) URL.revokeObjectURL(fileURL);
  fileURL = null;
  if (playing) {
    const scroll = [...document.querySelectorAll('.rail')].map(r => [r.previousElementSibling.querySelector('h2').textContent,r.scrollLeft]);
    if (route() === 'home') showHero(current);
    renderRows();
    document.querySelectorAll('.rail').forEach(r => {
      r.scrollLeft = new Map(scroll).get(r.previousElementSibling.querySelector('h2').textContent) || 0;
    });
  }
  playing = null;
});

$('#open-video').onclick = () => {
  dialog('Apri video', `<p>Incolla un link HTTPS diretto a un video MP4 o WebM, oppure scegli un file dal dispositivo.</p>
    <form id="url-form"><input id="url" required type="url" placeholder="https://…" aria-label="Link video" pattern="https://.+" autofocus>
    <button type="submit" class="primary">${icon('play')} Riproduci</button></form>
    <label class="secondary file-label">Scegli file<input type="file" id="file" accept="video/*"></label>`);
  $('#url-form').onsubmit = e => {
    e.preventDefault();
    const url = new URL($('#url').value);
    if (url.protocol === 'https:') openPlayer(url.hostname, url.href);
  };
  $('#file').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    fileURL = URL.createObjectURL(file);
    openPlayer(file.name, fileURL);
  };
};

$('#addons').onclick = () => {
  const external = (name, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ${icon('arrow')}</a>`;
  const easy = 'https://easystreams.realbestia.com/manifest.json';
  dialog('Addon di Stremio', `<p>Al primo avvio, Stremio Web configura il profilo ospite in questo browser. Puoi rimuovere gli addon quando vuoi. Gli account personali mantengono le proprie impostazioni.</p>
    <div class="actions"><a class="primary" href="./stremio/#/addons">Gestisci addon ${icon('arrow')}</a>
    <button id="copy" class="secondary">${icon('link')} Link Torrentio ITA</button></div>
    <input id="copy-url" aria-label="Link del manifest" readonly hidden>
    <h3>Inclusi nel profilo ospite</h3>
    <p>Torrentio, Torrentio ITA, MediaFusion, StreamViX, OpenSubtitles v3, IlCorsaroViola, ToastFlix, TOP X, TvVoo, AIO Metadata, Anime Kitsu e Toast Translator (Cinemeta 🇮🇹).</p>
    <p>EasyStreams si installa se il servizio risponde. <a href="./stremio/#/addons?addon=${encodeURIComponent(easy)}">Riprova ${icon('arrow')}</a></p>
    <h3>Configurazione personale</h3>
    <p>Per attivare i cataloghi di AIO Metadata o aggiungere gli altri servizi, genera il tuo link e incollalo in <strong>Gestisci addon → Aggiungi addon</strong>.</p>
    <div class="providers">
      ${external('AIO Metadata','https://aiometadatafortheweak.nhyira.dev/configure')}
      ${external('TOP Streaming','https://top-streaming.stream/configure?lang=it')}
      ${external('AIOStreams','https://aiostreams.elfhosted.com/')}
      ${external('Guida OMG TV','https://github.com/mccoy88f/OMG-Premium-TV')}
    </div>
    <p>Gli addon esterni possono ricevere il tuo indirizzo IP e le ricerche. I torrent richiedono un servizio compatibile come Stremio Service. I corti della home funzionano direttamente nel browser.</p>
    ${external('Elenco originale e altre guide','https://gist.github.com/qwertyuiop8899/cec540ca1727860a0d48e1a7d384a5a8')}`);
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(manifest);
      $('#copy').textContent = 'Copiato';
    } catch {
      const field = $('#copy-url');
      field.hidden = false;
      field.value = manifest;
      field.select();
    }
  };
};

$('#credits').onclick = () => dialog('Film e licenze', `<p>I cortometraggi e i fotogrammi sono di Blender Foundation e Blender Studio. La riproduzione carica il video da Internet Archive. La tua lista e i progressi restano nel browser.</p>
  <a class="text-link" href="https://github.com/SancioPanza88/stremio-web-italia/blob/main/CREDITS.md" target="_blank" rel="noopener noreferrer">Crediti, fonti e licenze ${icon('arrow')}</a>
  <p>Progetto indipendente basato su Stremio Web, distribuito con licenza GPL-2.0.</p>`);

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { step, index, info, play, save, shift, filter } = button.dataset;
  if (button.classList.contains('dismiss')) button.closest('dialog').close();
  if (step) showHero(current + Number(step));
  if (index !== undefined) showHero(Number(index));
  if (info) showInfo(film(info));
  if (play) {
    const item = film(play);
    openPlayer(item.title, item.url, item);
  }
  if (save) {
    if (saved[save]) delete saved[save]; else saved[save] = true;
    persist('saved', saved);
    document.querySelectorAll(`[data-save="${save}"]`).forEach(b => {
      b.setAttribute('aria-pressed', !!saved[save]);
      b.innerHTML = b.classList.contains('save') ? icon(saved[save] ? 'check' : 'plus') : saveLabel(save);
    });
    if (route() === 'lista') renderRows();
  }
  if (shift) {
    const rail = button.closest('.shelf').querySelector('.rail');
    rail.scrollBy({ left: Number(shift) * (rail.clientWidth + parseFloat(getComputedStyle(rail).gap)), behavior: 'smooth' });
  }
  if (filter) {
    genre = filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === genre));
    renderRows();
  }
  if (button.id === 'reset') {
    if (route() === 'catalogo') navigate();
    else location.hash = 'catalogo';
  }
  if (button.id === 'restart') {
    delete positions[playing.id];
    persist('progress', positions);
    video.currentTime = 0;
    video.play().catch(() => {});
  }
  if (button.id === 'retry') {
    $('#status').textContent = 'Caricamento del video…';
    video.load();
    video.play().catch(() => {});
  }
});
[panel, player].forEach(d => d.addEventListener('click', event => {
  if (event.target !== d) return;
  const box = d.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) d.close();
}));
$('#query').oninput = renderRows;
window.addEventListener('hashchange', navigate);
window.addEventListener('resize', () => document.querySelectorAll('.rail').forEach(updateArrows));
window.addEventListener('scroll', () => $('header').classList.toggle('scrolled', window.scrollY > 26), { passive: true });
navigate();
