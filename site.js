const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };
document.documentElement.classList.add('js');

// ---- the songs in the preview (made up), with the hue and strength each cover gives the page
const SONGS = [['Night Bus Home', 'Velvet Tram', 'yt', 352, .05], ['Paper Lanterns', 'Oona Field', 'sp', 45, .05], ['Glass Pier', 'Low Harbor', 'sc', 240, .045], ['Fern Season', 'The Allotments', 'sp', 155, .04],
  ['Copper Sky', 'Dusty Atlas', 'yt', 65, .045], ['Red Kettle', 'Sundown Riot', 'sc', 22, .06], ['Half Asleep', 'Marigold', 'yt', 290, .055], ['Slow Tide', 'Coral & Co', 'sp', 195, .04]];
let now = 0, on = true;
const art = i => el('i', 'art k' + (i + 1));
const card = i => { const b = el('button', 'card', art(i), el('b', '', SONGS[i][0]), el('span', '', SONGS[i][1])); b.type = 'button'; b.dataset.song = i; b.onclick = () => play(i); return b; };
for (const c of $$('[data-cards]')) { const [a, z] = c.dataset.cards.split(',').map(Number); for (let i = a; i < z; i++) c.append(card(i)); }
SONGS.forEach((s, i) => { const b = el('button', '', art(i)); b.type = 'button'; b.dataset.song = i; b.ariaLabel = 'Color of ' + s[0]; b.onclick = () => play(i); $('#swatches').append(b); });
function draw() {
  const [t, a, , h, c] = SONGS[now], root = document.documentElement.style;
  // The short way round the colour circle.
  const from = +(root.getPropertyValue('--h') || 352);
  root.setProperty('--h', from + ((h - from) % 360 + 540) % 360 - 180); root.setProperty('--c', c);
  $$('[data-t]').forEach(e => e.textContent = t); $$('[data-a]').forEach(e => e.textContent = a);
  $$('[data-art]').forEach(e => e.className = e.className.replace(/ ?k\d/, '') + ' k' + (now + 1));
  $$('[data-song]').forEach(e => { const y = +e.dataset.song === now; e.classList.toggle('on', y); e.ariaPressed = y; });
  $('[data-queue]').replaceChildren(...[0, 1, 2, 3].map(n => { const i = (now + n) % 8, s = SONGS[i]; return el('li', 's-' + s[2] + (n < 3 ? ' to-' + SONGS[(i + 1) % 8][2] : ''), art(i), el('div', '', el('b', '', s[0]), el('span', '', s[1]))); }));
  document.body.classList.toggle('halt', !on);
  $$('[data-pp]').forEach(b => { b.ariaLabel = on ? 'Pause' : 'Play'; b.querySelector('use').setAttribute('href', on ? '#pause' : '#play'); });
}
function play(i) { now = i; on = true; const l = $('[data-line]'); l.replaceWith(l.cloneNode()); draw(); }
$$('[data-pp]').forEach(b => b.onclick = () => { on = !on; draw(); });
draw();

// ---- features
const tabs = $$('[role=tab]');
const pick = t => tabs.forEach(x => { const y = x === t; x.ariaSelected = y; x.tabIndex = y ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !y; });
tabs.forEach((t, i) => {
  t.onclick = () => pick(t);
  t.onkeydown = e => {
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); const n = tabs.at(to % tabs.length); pick(n); n.focus();
  };
});

// ---- the iPhone steps. The phone shows the step that is picked; its icon opens the app.
const phone = $('.phone'), steps = $$('.steps button');
for (let i = 0; i < 9; i++) $('#icons').append(el('i', ''));
const mine = el('button', '', Object.assign(new Image(), { src: 'icon.svg', alt: '' }), 'Pentsound'); mine.type = 'button';
$('#icons').append(mine);
// Step 4 ends on the Home Screen, and step 5 inside the app.
function step(i) {
  clearTimeout(step.t);
  steps.forEach((s, n) => n === i ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current'));
  phone.dataset.step = i === 4 ? 6 : i + 1;
  if (i === 3) step.t = setTimeout(() => { phone.dataset.step = 5; }, 1600);
}
// On a small screen the phone is below the steps, so it is brought into view.
steps.forEach((s, i) => s.onclick = () => { step.by = true; step(i); if (innerWidth <= 900) phone.scrollIntoView({ block: 'center' }); });
mine.onclick = () => { step.by = true; step(4); };
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('https://pentsound.app'); b.textContent = 'Copied'; } catch { b.textContent = 'Select the link'; } setTimeout(() => { b.textContent = 'Copy link'; }, 2000); };

// ---- things come up as they are reached. The steps play through once, unless someone picks one.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen = new IntersectionObserver(all => all.forEach(e => {
  if (!e.isIntersecting) return;
  seen.unobserve(e.target); e.target.classList.add('in');
  if (e.target === phone && !still) [1, 2, 3, 4].forEach(i => setTimeout(() => { if (!step.by) step(i); }, [0, 2200, 4400, 6600, 10800][i]));
}), { threshold: .15 });
$$('.show').forEach(e => seen.observe(e));

// ---- the buttons lead straight to the newest setup file, or to the releases page without an answer from GitHub
fetch('https://api.github.com/repos/nufvaulted/pentsound-releases/releases/latest').then(r => r.json()).then(r => {
  const file = r.assets?.find(a => a.name.endsWith('-setup.exe'));
  if (!file?.browser_download_url.startsWith('https://github.com/nufvaulted/pentsound-releases/')) return;
  $('#get').href = $('#get2').href = file.browser_download_url;
  $('#version').textContent = 'Version ' + r.tag_name.replace(/^v/, '') + '. ';
}).catch(() => {});
