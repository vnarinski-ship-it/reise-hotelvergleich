import { animals } from './animals.js';

const guide = document.querySelector('#reef');
const detail = document.querySelector('#species');
const search = guide.querySelector('#reefSearch');
const filters = guide.querySelector('#reefFilters');
const grid = guide.querySelector('#reefGrid');
const clear = guide.querySelector('#reefClear');
const all = 'Alle';
let group = all;

function normalize(text) {
  return text.toLowerCase().replaceAll('ё', 'е').replaceAll('ß', 'ss')
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').trim();
}

function showAnimal(animal) {
  const { id, name, russian, latin, habitat, behavior, author, file, license } = animal;
  const credit = license === 'CC0' ? '<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>' : license ? `<a href="https://creativecommons.org/licenses/${license}/" target="_blank" rel="noopener">CC ${license.replace('/', ' ').toUpperCase()}</a>` : 'Gemeinfrei';
  detail.querySelector('article').innerHTML = `
    <img src="reef/${id}.webp" alt="${name}">
    <h2 id="speciesTitle">${name}</h2>
    <p><span lang="ru">${russian}</span> · <i>${latin}</i></p>
    <strong>So erkennst du das Tier</strong><p>${habitat}</p>
    <strong>Verhalten</strong><p>${behavior}</p>
    <small><a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">Foto auf Wikimedia Commons</a> · ${author} · ${credit} · verkleinert, WebP</small>`;
  detail.showModal();
  detail.scrollTop = 0;
}

function render() {
  for (const button of filters.children) button.setAttribute('aria-pressed', button.textContent === group);
  const query = normalize(search.value);
  const words = query.split(/\s+/);
  const matches = animals.filter(a => {
    if (group !== all && group !== a.group) return false;
    const description = normalize([a.name, a.russian, a.latin, a.habitat, a.behavior, a.tags].join(' '));
    return words.every(word => description.includes(word));
  });
  clear.hidden = !query && group === all;
  guide.querySelector('#reefCount').textContent = matches.length ? `${matches.length} von ${animals.length} Arten` : 'Keine Treffer';
  grid.replaceChildren(...matches.map(animal => {
    const button = document.createElement('button');
    button.className = 'reef-card';
    button.innerHTML = `<img src="reef/${animal.id}.webp" alt="">
      <strong>${animal.name}</strong><span lang="ru">${animal.russian}</span>`;
    button.onclick = () => showAnimal(animal);
    return button;
  }));
}

for (const label of new Set([all, ...animals.map(a => a.group)])) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => { group = label; render(); };
  filters.append(button);
}
search.oninput = render;
clear.onclick = () => {
  search.value = '';
  group = all;
  render();
  search.focus();
};
document.querySelector('#openReef').onclick = () => {
  document.querySelector('#menuPanel').hidden = true;
  const menu = document.querySelector('#menuButton');
  menu.setAttribute('aria-expanded', 'false');
  menu.focus();
  render();
  guide.showModal();
  guide.scrollTop = 0;
};
