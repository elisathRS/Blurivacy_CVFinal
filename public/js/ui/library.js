// Library grid (owner: frontend-engineer). Only textContent and attributes: never innerHTML with data.
// Every object URL is revoked when its tile goes away.
const $ = (id) => document.getElementById(id);
let urls = [];

export const formatDate = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
export const facesText = (n) => (n === 0 ? 'No faces' : n === 1 ? '1 face blurred' : `${n} faces blurred`);

export function renderLibrary(photos, { onOpen }) {
  for (const u of urls) URL.revokeObjectURL(u);
  urls = [];
  const grid = $('library-grid');
  grid.replaceChildren();
  $('library-empty').hidden = photos.length > 0;
  $('library-count').textContent = photos.length === 1 ? '1 photo' : `${photos.length} photos`;

  for (const p of photos) {
    const li = document.createElement('li');
    li.className = 'tile';
    li.dataset.id = p.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tile-btn';
    const img = document.createElement('img');
    const url = URL.createObjectURL(p.thumb || p.blob);
    urls.push(url);
    img.src = url;
    img.alt = `Blurred photo: ${p.name}`;
    img.loading = 'lazy';
    img.width = 180; img.height = 135;
    const name = document.createElement('span');
    name.className = 'tile-name';
    name.textContent = p.name;
    const meta = document.createElement('span');
    meta.className = 'tile-meta';
    meta.textContent = `${formatDate(p.createdAt)} · ${facesText(p.faceCount)}`;
    btn.append(img, name, meta);
    btn.addEventListener('click', () => onOpen(p, btn));
    li.append(btn);
    grid.append(li);
  }
}
