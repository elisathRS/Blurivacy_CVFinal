// Library grid rendered from a <template>; each tile owns one object URL and revokes it when removed.
export class LibraryGrid {
  #urls = new Map();                                           // photo id → blob: URL
  constructor(list, template) { this.list = list; this.template = template; }
  render(photos) {                                             // photos: [{ id, name, thumb: Blob }]
    const keep = new Set(photos.map((p) => p.id));
    for (const [id] of this.#urls) if (!keep.has(id)) this.remove(id);
    for (const p of photos) if (!this.#urls.has(p.id)) this.add(p);
  }
  add(p) {
    const frag = this.template.content.cloneNode(true);        // template content is inert until cloned
    const li = frag.querySelector('li'), img = frag.querySelector('img'), btn = frag.querySelector('button');
    li.dataset.id = p.id;
    const url = URL.createObjectURL(p.thumb);
    this.#urls.set(p.id, url);
    img.src = url; img.alt = `Blurred photo: ${p.name}`;        // textContent/attributes only: never innerHTML with data
    btn.setAttribute('aria-label', `Delete photo ${p.name}`);
    this.list.append(frag);
  }
  remove(id) {
    URL.revokeObjectURL(this.#urls.get(id));                   // release the Blob held by the URL
    this.#urls.delete(id);
    this.list.querySelector(`li[data-id="${CSS.escape(id)}"]`)?.remove();
  }
  get liveUrls() { return [...this.#urls.values()]; }
}
