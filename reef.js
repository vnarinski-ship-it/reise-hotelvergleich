import { animals } from './animals.js?v=29';

const guide = document.querySelector('#reef');
const detail = document.querySelector('#species');
const search = guide.querySelector('#reefSearch');
const filters = guide.querySelector('#reefFilters');
const grid = guide.querySelector('#reefGrid');
const clear = guide.querySelector('#reefClear');
const look = guide.querySelector('#reefLook');
const risk = guide.querySelector('#reefRisk');
const topButton = guide.querySelector('#reefTop');
const safety = ['Beobachten', 'Vorsicht', 'Gefahr'];
const all = 'Alle';
let group = all;

function normalize(text) {
  return text.toLowerCase().replaceAll('ё', 'е').replaceAll('ß', 'ss')
    .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .replace(/fue?siliere?n?\b/g, 'fuesilier')
    .replace(/\bnadelfoe?rmig/g, 'nadelfoermig')
    .replace(/\bdue?nn/g, 'duenn')
    .replace(/\b(lang|duenn|nadelfoermig|langgestreckt|gestreift|gepunktet|gefleckt|blau|gelb|rot|gruen|schwarz|weiss|silbern|golden)e[nrms]?\b/g, '$1')
    .replace(/makrelen\b/g, 'makrele')
    .replace(/полосат(ая|ые|ый|ую)/g, 'полосат');

}

function indexAnimal(animal) {
  const {name, russian, latin, habitat, behavior, group, tags} = animal;
  const appearance = normalize([name, habitat, tags].join(' ')).replaceAll('rotmeer', '');
  const features = [];
  if (/streif|band|baender|gebaendert|querbalken|linien/.test(appearance)) features.push('streifen gestreift');
  if (/punkt|tupfen/.test(appearance)) features.push('punkte gepunktet');
  if (/fleck|gescheckt/.test(appearance)) features.push('flecken gefleckt');
  if (/abgeflacht|flacher koerper|scheibe|rochen|manta/.test(appearance)) features.push('flach');
  if (/nadelfoermig|aal|muraene|barrakuda|langgestreckt|schlangenfoermig/.test(appearance)) features.push('schmal');
  if (/\brund|kugelfisch|igelfisch|seeigel/.test(appearance)) features.push('rund');
  const keys = [appearance, features.join(' ')].join(' ');
  const text = [keys, normalize(name), normalize(name).replaceAll(' ', ''), normalize([russian, latin, group, behavior, habitat, tags, animal.warning].join(' '))].join(' ');
  return {animal, keys, text};
}
const catalog = animals.map(indexAnimal);

function sizeText({size, id, group, latin, name}) {
  const measure = id === 'krake' || /^(Sepia|Sepioteuthis) /.test(latin) ? 'Mantellänge'
    : ['karett','gruene'].includes(id) ? 'Panzerlänge'
    : /^(Taeniura|Pastinachus|Aetobatus|Mobula) /.test(latin) ? 'Scheibenbreite'
    : /Seeigel|Seestern|qualle|anemone/i.test(name) ? 'Durchmesser'
    : group === 'Korallen' ? 'Kolonie' : 'Länge';
  const value = size >= 100 ? (size / 100).toLocaleString('de-DE') + ' m' : size + ' cm';
  return `<span>${measure}<b>bis ca. ${value}</b></span>`;
}

function showAnimal(animal) {
  const { id, name, russian, latin, habitat, behavior, author, file, license } = animal;
  const credit = license === 'CC0' ? '<a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>' : license ? `<a href="https://creativecommons.org/licenses/${license}/" target="_blank" rel="noopener">CC ${license.replace('/', ' ').toUpperCase()}</a>` : 'Gemeinfrei';
  detail.querySelector('article').innerHTML = `
    <img src="reef/${id}.webp" alt="${name}">
    <h2 id="speciesTitle">${name}</h2>
    <p><span lang="ru">${russian}</span> · <i>${latin}</i></p>
    <div class="reef-facts">${sizeText(animal)}<span>Typische Tiefe<b>ca. ${animal.depth} m</b></span></div>
    <p class="reef-safety risk-${animal.risk}"><strong>${safety[animal.risk]}</strong> ${animal.warning || 'Abstand halten, nicht berühren oder füttern.'}</p>
    <strong>So erkennst du das Tier</strong><p>${habitat}</p>
    <strong>Verhalten</strong><p>${behavior}</p>
    <small>Größe und Tiefe sind Richtwerte. Die Fotos können aus anderen Teilen des Verbreitungsgebiets stammen.</small>
    <p><a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/${encodeURIComponent(latin.replaceAll(' ', '_'))}">Mehr zur Art (englisch) ↗</a></p>
    <small><a href="https://commons.wikimedia.org/wiki/File:${file}" target="_blank" rel="noopener">Foto auf Wikimedia Commons</a> · ${author} · ${credit} · verkleinert, WebP</small>`;
  detail.showModal();
  detail.scrollTop = 0;
}

function render() {
  for (const button of filters.children) button.setAttribute('aria-pressed', button.textContent === group);
  const query = normalize(search.value);
  const words = query.split(/\s+/).filter(word => !['und', 'der', 'die', 'das', 'ein', 'eine'].includes(word));
  const feature = normalize(look.value);
  const candidates = catalog.filter(({text, keys}) => words.every(word =>
    ['rot', 'gelb', 'blau', 'gruen', 'orange', 'schwarz', 'weiss', 'silber'].includes(word)
      ? keys.includes(word) : text.includes(word)
  ));
  const matches = candidates.filter(({animal, keys}) =>
    (group === all || group === animal.group) && keys.includes(feature) &&
    (!risk.value || animal.risk === Number(risk.value))
  ).map(entry => entry.animal);
  const help = guide.querySelector('#reefHelp');
  help.hidden = true;
  if (!matches.length) {
    help.hidden = false;
    if (candidates.length) {
      help.textContent = feature || risk.value ? 'Ändere die Filter, um weitere Arten zu sehen.' : 'Treffer in anderen Gruppen. Wähle „Alle“, um sie zu sehen.';
    } else {
      help.textContent = 'Kein passender Steckbrief im Katalog. Probiere eine Farbe oder nur einen Teil des Namens. ';
      const link = document.createElement('a');
      const language = /[а-я]/.test(query) ? 'ru' : 'de';
      link.href = 'https://' + language + '.wikipedia.org/w/index.php?search=' + encodeURIComponent(search.value.trim());
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Auf Wikipedia weitersuchen ↗';
      help.append(link);
    }
  } else if (matches.length > 1 && query.includes('nadel')) {
    help.hidden = false;
    help.textContent = 'Direkt unter der Oberfläche? Vergleiche die Hornhechte. Am Riff erkennst du den Flötenfisch am Schwanzfaden, die kleine Seenadel lebt dicht am Boden.';
  } else if (matches.length > 1 && query.includes('makrele')) {
    help.hidden = false;
    help.textContent = 'Vergleiche die Streifen auf den Fotos. Sie können quer oder längs verlaufen und unterschiedlich breit sein.';
  }
  clear.hidden = !query && group === all && !feature && !risk.value;
  guide.querySelector('#reefCount').textContent = matches.length ? `${matches.length} von ${animals.length} Arten` : 'Keine Treffer';
  grid.replaceChildren(...matches.map(animal => {
    const button = document.createElement('button');
    button.className = 'reef-card';
    button.innerHTML = `<img loading="lazy" decoding="async" src="reef/${animal.id}.webp" alt="">
      <span class="reef-label risk-${animal.risk}">${safety[animal.risk]}</span>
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
search.oninput = look.onchange = risk.onchange = render;
guide.onscroll = () => { topButton.hidden = guide.scrollTop < 400; };
topButton.onclick = () => { guide.scrollTop = 0; search.focus(); };
clear.onclick = () => {
  search.value = look.value = risk.value = '';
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
