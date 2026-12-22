import { hotels as seedHotels } from './data.js?v=6';
import { criteria, rankHotels } from './core.js?v=4';
import { addNoteButton, hotelNoteLabel, hotelNotesBlock } from './hotel-notes.js?v=4';

const STORAGE_KEY = 'reisekompass-v1';
const defaultWeights = Object.fromEntries(criteria.map(([key]) => [key, ['reef','wind','pool','couples','value'].includes(key) ? 5 : 3]));
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
let state = { weights: {...defaultWeights, ...(saved.weights || {})}, prices: saved.prices || {} };

const diveCenters = [
  {
    name:'Scuba World Divers Makadi Bay',
    location:'Madinat Makadi / Jaz Makadina',
    phone:'+20 102 228 8483',
    phoneHref:'+201022288483',
    email:'info@scubaworlddivers.com',
    distance:'ca. 3–4 km vom Siva Golden Bay',
    pickup:'Kostenloser Transfer von Hotels in Makadi Bay',
    note:'Du warst bereits 2018 bei Scuba World Divers (Membership #4036). Repeater-/Online-Rabatt vor Buchung prüfen.'
  },
  {
    name:'Aquarius Diving Club Makadi Bay',
    location:'Grand Waterworld Resort / Grand Makadi',
    phone:'+20 100 160 0742',
    phoneHref:'+201001600742',
    email:'reservation@aquariusredsea.com',
    distance:'ca. 2–4 km vom Siva Golden Bay',
    pickup:'Hotelabholung in Makadi Bay verfügbar; Preis vorher bestätigen',
    note:'Preislich besonders interessant für 3 bzw. 5 Tauchtage.'
  },
  {
    name:'Master Diving Center Makadi',
    location:'Serenity & Fun City Hotel Makadi',
    phone:'+20 115 084 0555',
    phoneHref:'+201150840555',
    email:'info@masterdivingcenter.com',
    distance:'direkt neben dem Siva / etwa 0,2 km',
    pickup:'Wegen der Nähe zuerst direkt anfragen',
    note:'Für dich voraussichtlich die bequemste Basis, falls der Paketpreis passt.'
  },
  {
    name:'Extra Divers Makadi Bay',
    location:'Cleopatra Luxury Resort Makadi Bay',
    phone:'+20 122 156 3305',
    phoneHref:'+201221563305',
    email:'makadibay@extradivers.org',
    distance:'ca. 4–5 km vom Siva Golden Bay',
    pickup:'Transfer in der Makadi-Bucht verfügbar; Siva konkret bestätigen',
    note:'Hausriff- und Bootstauchgänge; Nitrox verfügbar.'
  },
  {
    name:'IDive Diving Center',
    location:'Fort Arabesque Resort, Makadi Bay',
    phone:'+20 122 737 5820',
    phoneHref:'+201227375820',
    email:'idive@idivedivingcenter.com',
    distance:'ca. 4 km vom Siva Golden Bay',
    pickup:'Transfer vorab mit der Basis abstimmen',
    note:'PADI 5★ / ECO Center; sehr gutes Hausriff, preislich meist höher als Aquarius/Scuba World.'
  }
];

const $ = selector => document.querySelector(selector);
const euro = new Intl.NumberFormat('de-DE', {style:'currency', currency:'EUR', maximumFractionDigits:0});
const date = new Intl.DateTimeFormat('de-DE', {dateStyle:'short', timeStyle:'short'});
const persist = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const hotels = () => seedHotels.map(h => ({...h, prices: state.prices[h.id] || []}));
const query = () => ({ maxPrice:$('#maxPrice').value, operator:$('#operatorFilter').value, departureAfter:$('#departureAfter').value, returnBefore:$('#returnBefore').value, dateFrom:$('#dateFrom').value, dateTo:$('#dateTo').value });

function renderWeights() {
  $('#weights').innerHTML = criteria.map(([key,label]) => `<label><span>${label}</span><output for="w-${key}">${state.weights[key]}</output><input id="w-${key}" data-weight="${key}" type="range" min="0" max="5" value="${state.weights[key]}"></label>`).join('');
  document.querySelectorAll('[data-weight]').forEach(input => input.addEventListener('input', event => {
    state.weights[event.target.dataset.weight] = Number(event.target.value);
    event.target.previousElementSibling.value = event.target.value;
    $('#sort').value = 'score';
    persist(); renderHotels();
  }));
}

function renderDiveCenters() {
  $('#diveCentersList').innerHTML = diveCenters.map(center => `<article class="dive-center-card">
    <div class="dive-center-head"><div><h3>${center.name}</h3><p>${center.location}</p></div></div>
    <div class="dive-contact-grid">
      <a href="tel:${center.phoneHref}">📞 <span><small>Telefon / WhatsApp</small><strong>${center.phone}</strong></span></a>
      <a href="mailto:${center.email}">✉️ <span><small>E-Mail</small><strong>${center.email}</strong></span></a>
    </div>
    <div class="dive-facts"><span><b>📍 Entfernung:</b> ${center.distance}</span><span><b>🚐 Abholung:</b> ${center.pickup}</span></div>
    <p class="dive-note">${center.note}</p>
  </article>`).join('');
}

function renderHotels() {
  let ranked = rankHotels(hotels(), state.weights, query());
  if ($('#onlyPrices').checked) ranked = ranked.filter(h => h.price || h.prices.length);
  const sort = $('#sort').value;
  ranked.sort(sort === 'price'
    ? (a,b) => ((a.price?.amount ?? latestStoredPrice(a)?.amount ?? Infinity) - (b.price?.amount ?? latestStoredPrice(b)?.amount ?? Infinity))
    : sort === 'rating' ? (a,b) => b.rating-a.rating
    : (a,b) => b.score-a.score);
  $('#resultCount').textContent = ranked.length;
  $('#emptyState').hidden = ranked.length > 0;
  $('#hotelList').innerHTML = ranked.map((hotel,index) => hotelCard(hotel,index)).join('');
  document.querySelectorAll('[data-detail]').forEach(button => button.addEventListener('click', () => showDetail(button.dataset.detail)));
  document.querySelectorAll('[data-add-price]').forEach(button => button.addEventListener('click', () => openPriceDialog(button.dataset.addPrice)));
}

function latestStoredPrice(hotel) {
  if (!hotel.prices?.length) return null;
  return [...hotel.prices].sort((a,b) => new Date(b.savedAt) - new Date(a.savedAt))[0];
}

function uberMorningBlock(hotel) {
  const info = hotel.bellaVista?.uber0710;
  if (!info) return '';
  return `<div class="uber-morning">
    <strong>🚕 Uber ca. 07:10 Uhr</strong>
    <span><b>Verfügbarkeit:</b> ${info.availability}</span>
    <span><b>Suche/Warten:</b> ${info.searchWait}</span>
    <span><b>Hotel → Uber-Abholpunkt:</b> ${info.pickupDistanceKm} · ${info.pickupWalk}</span>
    <span><b>Abholpunkt:</b> ${info.pickupPoint}</span>
  </div>`;
}

function divingBlock(hotel, detailed=false) {
  const info = hotel.diving;
  if (!info) return '';
  return `<div class="diving-info">
    <strong>🤿 Tauchen</strong>
    <span><b>Feste Basis am/nahe Hotel:</b> ${info.onsite}</span>
    <span><b>Center:</b> ${info.center}</span>
    <span><b>3 Tage:</b> ${info.threeDays}</span>
    <span><b>5 Tage:</b> ${info.fiveDays}</span>
    ${detailed && info.note ? `<small>${info.note}</small>` : ''}
  </div>`;
}

function hotelCard(hotel,index) {
  const score = Math.round(hotel.score * 10);
  const latest = latestStoredPrice(hotel);
  const source = hotel.price
    ? `<div class="price"><small>${hotel.price.source} · ${hotel.price.operator}</small><strong>${euro.format(hotel.price.amount)}</strong><span>gesamt für 2 · Stand ${new Date(hotel.price.savedAt).toLocaleDateString('de-DE')}</span></div>`
    : latest
      ? `<div class="price filtered"><small>Letzter gespeicherter Preis · ${latest.source}${latest.operator ? ` · ${latest.operator}` : ''}</small><strong>${euro.format(latest.amount)}</strong><span>gesamt für 2 · Stand ${new Date(latest.savedAt).toLocaleDateString('de-DE')}</span><button class="text-button" data-detail="${hotel.id}">Preisdetails ansehen →</button></div>`
      : `<div class="price missing"><small>Noch kein Angebot</small><strong>Preis fehlt</strong><button class="text-button" data-add-price="${hotel.id}">Jetzt eintragen →</button></div>`;
  return `<article class="hotel-card card">
    <div class="rank ${index < 3 ? 'top' : ''}">${index+1}</div>
    <div class="hotel-main"><div class="hotel-meta"><span>${'★'.repeat(hotel.stars)}</span> ${hotel.area}</div><h3>${hotel.name}</h3>${addNoteButton(hotel)}<p>${hotel.summary}</p><div class="tags">${hotel.tags.map(t=>`<span>${t}</span>`).join('')}</div>${uberMorningBlock(hotel)}${divingBlock(hotel)}${hotelNotesBlock(hotel.id)}</div>
    <div class="match"><div class="score-ring" style="--score:${score}"><span>${score}</span><small>/100</small></div><strong>Euer Match</strong><span>Kriterien ${hotel.rating.toFixed(1)}/10</span></div>
    ${source}
    <div class="card-actions"><button class="button ghost" data-detail="${hotel.id}">Details ansehen</button><button type="button" class="button ghost" data-hotel-note="${hotel.id}">${hotelNoteLabel(hotel.id)}</button><a class="button primary" target="_blank" rel="noopener noreferrer" href="${searchLink('check24', hotel.name)}">Bei CHECK24 suchen ↗</a></div>
  </article>`;
}

function searchLink(source, hotel) {
  const period = [$('#dateFrom').value, $('#dateTo').value].filter(Boolean).join(' bis ');
  const term = encodeURIComponent(`${hotel} ${period} Nürnberg`);
  return source === 'check24' ? `https://urlaub.check24.de/suche?q=${term}` : `https://www.ab-in-den-urlaub.de/search?search=${term}`;
}

function showDetail(id) {
  const hotel = hotels().find(h => h.id === id);
  $('#detailContent').innerHTML = `<div class="dialog-head"><div><p class="eyebrow dark">${hotel.area} · ${hotel.stars} Sterne</p><h2>${hotel.name}</h2></div><button class="icon-button" onclick="this.closest('dialog').close()" aria-label="Schließen">×</button></div>${addNoteButton(hotel)}<p class="detail-summary">${hotel.summary}</p>${uberMorningBlock(hotel)}${divingBlock(hotel,true)}${hotelNotesBlock(hotel.id)}<div class="rating-grid">${criteria.map(([key,label])=>`<div><span>${label}</span><strong>${hotel.ratings[key]}/10</strong><i><b style="width:${hotel.ratings[key]*10}%"></b></i></div>`).join('')}</div><div class="price-history"><h3>Gespeicherte Preisstände</h3>${hotel.prices.length ? hotel.prices.sort((a,b)=>b.savedAt.localeCompare(a.savedAt)).map(p=>`<div><span><strong>${p.source}</strong><small>${p.operator} · ${p.transfer || 'Transfer k. A.'}</small></span><span><strong>${euro.format(p.amount)}</strong><small>${date.format(new Date(p.outbound))} – ${date.format(new Date(p.inbound))}</small></span></div>`).join('') : '<p>Noch keine Preisstände gespeichert.</p>'}</div><div class="dialog-actions"><button type="button" class="button ghost" data-hotel-note="${hotel.id}">${hotelNoteLabel(hotel.id)}</button><a class="button ghost" target="_blank" rel="noopener noreferrer" href="${searchLink('ab',hotel.name)}">ab-in-den-urlaub ↗</a><button class="button primary" data-modal-price="${hotel.id}">Preis eintragen</button></div>`;
  $('[data-modal-price]')?.addEventListener('click', () => { $('#detailDialog').close(); openPriceDialog(id); });
  $('#detailDialog').showModal();
}

function openPriceDialog(id='') {
  if (id) $('#priceHotel').value = id;
  else $('#priceHotel').selectedIndex = 0;
  $('#priceDialog').showModal();
}

function savePrice(event) {
  event.preventDefault();
  if (!$('#priceForm').reportValidity()) return;
  const id = $('#priceHotel').value;
  const entry = { id: crypto.randomUUID(), source:$('#priceSource').value, amount:Number($('#priceAmount').value), outbound:$('#outbound').value, inbound:$('#inbound').value, transfer:$('#transfer').value.trim(), operator:$('#operator').value.trim(), savedAt:new Date().toISOString() };
  state.prices[id] = [...(state.prices[id] || []), entry];
  persist(); $('#priceDialog').close(); $('#priceForm').reset(); renderHotels();
  const isVisible = rankHotels(hotels(), state.weights, query()).find(hotel => hotel.id === id)?.price;
  toast(isVisible ? 'Preisstand wurde lokal gespeichert.' : 'Preisstand gespeichert – auf der Karte wird immer der letzte Preis gezeigt.');
}

function toast(message) { $('#toast').textContent=message; $('#toast').classList.add('show'); setTimeout(()=>$('#toast').classList.remove('show'),2800); }

$('#priceHotel').innerHTML = seedHotels.map(h=>`<option value="${h.id}">${h.name}</option>`).join('');
renderWeights();
renderDiveCenters();
renderHotels();
document.querySelectorAll('.filters input, .filters select, #sort').forEach(el => el.addEventListener('input', renderHotels));
$('#openPricesButton').addEventListener('click',()=>openPriceDialog());
$('#priceForm').addEventListener('submit',savePrice);
document.querySelectorAll('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$('#resetButton').addEventListener('click',()=>{ if(confirm('Gewichtungen und gespeicherte Preise wirklich zurücksetzen?')) { localStorage.removeItem(STORAGE_KEY); location.reload(); }});

$('#menuButton').addEventListener('click', () => {
  const panel = $('#menuPanel');
  panel.hidden = !panel.hidden;
  $('#menuButton').setAttribute('aria-expanded', String(!panel.hidden));
});
$('#openDiveCenters').addEventListener('click', () => {
  $('#menuPanel').hidden = true;
  $('#menuButton').setAttribute('aria-expanded','false');
  $('#diveCentersDialog').showModal();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.nav-actions')) {
    $('#menuPanel').hidden = true;
    $('#menuButton').setAttribute('aria-expanded','false');
  }
});

document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); }));
if ('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'));
