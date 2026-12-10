/* VELORA concept demo. Edit CONFIG to swap in real client details. */
const CONFIG = {
  cafeName: 'VELORA',
  whatsapp: '15555550123',      // DEMO PLACEHOLDER. Replace with the client's number, digits only, with country code.
  currency: '$',
  deliveryFee: 3,
  openHour: 8, closeHour: 21,   // last reservation slot starts at 21:30
  maxGuests: 12
};

const CATEGORIES = [
  ['all', 'All'], ['coffee', 'Coffee'], ['cold', 'Cold drinks'], ['breakfast', 'Breakfast'], ['burgers', 'Burgers and sandwiches'], ['desserts', 'Desserts']
];
const IMG = { coffee: 'coffee', cold: 'cold', breakfast: 'breakfast', burgers: 'burger', desserts: 'dessert' };
const MENU = [
  { id: 'c1', cat: 'coffee', name: 'Velora Flat White', price: 5.5, desc: 'Double ristretto, silky microfoam, a touch of honey.', featured: true },
  { id: 'c2', cat: 'coffee', name: 'Espresso', price: 3.5, desc: 'Single-origin, medium roast, notes of cocoa and orange.' },
  { id: 'c3', cat: 'coffee', name: 'Cardamom Latte', price: 6, desc: 'Espresso, steamed milk and house cardamom syrup.' },
  { id: 'c4', cat: 'coffee', name: 'Pour-over of the Day', price: 6.5, desc: 'Hand-brewed V60. Ask which bean is on the bar.' },
  { id: 'd1', cat: 'cold', name: 'Gold Cold Brew', price: 6, desc: 'Steeped 18 hours, served over clear ice.', featured: true },
  { id: 'd2', cat: 'cold', name: 'Iced Spanish Latte', price: 6.5, desc: 'Espresso, condensed milk and cold milk over ice.' },
  { id: 'd3', cat: 'cold', name: 'Orange Espresso Tonic', price: 6, desc: 'Bright, bitter and sparkling.' },
  { id: 'b1', cat: 'breakfast', name: 'Avocado Sourdough', price: 11, desc: 'Smashed avocado, poached egg, chili flakes, lime.' },
  { id: 'b2', cat: 'breakfast', name: 'Butter Croissant', price: 4, desc: 'Baked at 6am. Laminated by hand, 27 layers.' },
  { id: 'b3', cat: 'breakfast', name: 'Shakshuka Skillet', price: 12.5, desc: 'Spiced tomato, baked eggs, feta, warm bread.' },
  { id: 's1', cat: 'burgers', name: 'Velora Burger', price: 14, desc: 'Beef patty, aged cheddar, pickles, house sauce, brioche.', featured: true },
  { id: 's2', cat: 'burgers', name: 'Crispy Chicken Sandwich', price: 12.5, desc: 'Buttermilk chicken, slaw, chili honey.' },
  { id: 's3', cat: 'burgers', name: 'Truffle Grilled Cheese', price: 10, desc: 'Three cheeses and truffle butter on sourdough.' },
  { id: 'e1', cat: 'desserts', name: 'Pistachio Tart', price: 7.5, desc: 'Buttery shell, pistachio cream, gold leaf.' },
  { id: 'e2', cat: 'desserts', name: 'Dark Chocolate Layer Cake', price: 7, desc: 'Seventy percent cocoa, salted caramel, cream.' },
  { id: 'e3', cat: 'desserts', name: 'Tiramisu', price: 7, desc: 'Espresso-soaked sponge, mascarpone, cocoa.' }
];
const GALLERY = [
  ['coffee', 'Flat white with steam'], ['hero', 'Latte in the morning light'], ['burger', 'The Velora burger'],
  ['dessert', 'Chocolate layer cake'], ['breakfast', 'Weekend breakfast plate'], ['cold', 'Gold cold brew']
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => CONFIG.currency + n.toFixed(2);
const byId = id => MENU.find(m => m.id === id);
const img = m => `assets/images/${IMG[m.cat]}.svg`;

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

/* ---------- Menu rendering ---------- */
function cardHTML(m) {
  return `<article class="card"><img src="${img(m)}" alt="${m.name}" loading="lazy">
    <div class="card-body"><h3>${m.name}</h3><p>${m.desc}</p>
    <div class="card-foot"><span class="price">${money(m.price)}</span><button class="add" data-add="${m.id}">Add to cart</button></div></div></article>`;
}
function renderFilters() {
  $('#filters').innerHTML = CATEGORIES.map(([k, l], i) =>
    `<button role="tab" data-cat="${k}" aria-selected="${i === 0}" class="${i === 0 ? 'active' : ''}">${l}</button>`).join('');
}
function renderMenu(cat = 'all') {
  const items = cat === 'all' ? MENU : MENU.filter(m => m.cat === cat);
  $('#menuGrid').innerHTML = items.map(cardHTML).join('');
}
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button[data-cat]'); if (!b) return;
  $$('#filters button').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
  renderMenu(b.dataset.cat);
});
function renderFeatured() { $('#featuredGrid').innerHTML = MENU.filter(m => m.featured).map(cardHTML).join(''); }
function renderGallery() {
  $('#galleryGrid').innerHTML = GALLERY.map(([f, alt]) =>
    `<button data-src="assets/images/${f}.svg" data-alt="${alt}"><img src="assets/images/${f}.svg" alt="${alt}" loading="lazy"></button>`).join('');
}
$('#galleryGrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const lb = $('#lightbox'); const i = $('img', lb); i.src = b.dataset.src; i.alt = b.dataset.alt; lb.classList.add('open');
});
$('#lightbox').addEventListener('click', () => $('#lightbox').classList.remove('open'));

/* ---------- Cart ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('velora-cart')) || {}; } catch (e) { cart = {}; }
Object.keys(cart).forEach(id => { if (!byId(id)) delete cart[id]; });
const save = () => { try { localStorage.setItem('velora-cart', JSON.stringify(cart)); } catch (e) {} };
const orderType = () => $('input[name="type"]:checked', $('#orderForm')).value;

function totals() {
  const subtotal = Object.entries(cart).reduce((s, [id, q]) => s + byId(id).price * q, 0);
  const fee = subtotal > 0 && orderType() === 'Delivery' ? CONFIG.deliveryFee : 0;
  return { subtotal, fee, total: subtotal + fee };
}
function renderCart() {
  const ids = Object.keys(cart);
  $('#cartCount').textContent = ids.reduce((s, id) => s + cart[id], 0);
  $('#cartItems').innerHTML = ids.length ? ids.map(id => {
    const m = byId(id), q = cart[id];
    return `<div class="line"><img src="${img(m)}" alt=""><div><h4>${m.name}</h4><small>${money(m.price)} each</small>
      <div class="qty"><button data-dec="${id}" aria-label="Decrease quantity of ${m.name}">&minus;</button><span>${q}</span><button data-inc="${id}" aria-label="Increase quantity of ${m.name}">+</button></div></div>
      <div class="line-end"><strong>${money(m.price * q)}</strong><br><button class="rm" data-rm="${id}">Remove</button></div></div>`;
  }).join('') : '<p class="empty">Your cart is empty. Add something from the menu.</p>';
  const t = totals();
  $('#totals').innerHTML = ids.length ? `<div><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
    ${t.fee ? `<div><span>Delivery fee</span><span>${money(t.fee)}</span></div>` : ''}
    <div class="grand"><span>Total</span><span>${money(t.total)}</span></div>` : '';
  $('#orderForm').hidden = !ids.length;
}
function add(id) { cart[id] = (cart[id] || 0) + 1; save(); renderCart(); toast(`${byId(id).name} added to cart`); }
document.addEventListener('click', e => {
  const t = e.target;
  if (t.dataset.add) return add(t.dataset.add);
  if (t.dataset.inc) { cart[t.dataset.inc]++; }
  else if (t.dataset.dec) { if (--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; }
  else if (t.dataset.rm) { delete cart[t.dataset.rm]; }
  else return;
  save(); renderCart();
});
const drawer = $('#drawer'), overlay = $('#overlay');
function openCart() { drawer.classList.add('open'); overlay.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); $('#closeCart').focus(); }
function closeCart() { drawer.classList.remove('open'); overlay.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }
$('#openCart').addEventListener('click', openCart);
$$('[data-open-cart]').forEach(b => b.addEventListener('click', openCart));
$('#closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); $('#lightbox').classList.remove('open'); closeNav(); } });

/* ---------- Validation helpers ---------- */
function setErr(field, msg) {
  field.classList.toggle('bad', !!msg);
  const s = field.parentElement.querySelector('.err'); if (s) s.textContent = msg || '';
  return !msg;
}
const phoneOK = v => { const d = v.replace(/[\s\-()+]/g, ''); return /^\d{7,15}$/.test(d); };
const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- Order form ---------- */
const of = $('#orderForm');
$$('input[name="type"]', of).forEach(r => r.addEventListener('change', () => { $('#addrWrap').hidden = orderType() !== 'Delivery'; renderCart(); }));
of.addEventListener('submit', e => {
  e.preventDefault();
  if (!Object.keys(cart).length) return toast('Add an item before ordering');
  const f = of.elements, del = orderType() === 'Delivery';
  const ok = [
    setErr(f.name, f.name.value.trim().length < 2 ? 'Enter your name' : ''),
    setErr(f.phone, !phoneOK(f.phone.value) ? 'Enter a valid phone number (7 to 15 digits)' : ''),
    del ? setErr(f.address, f.address.value.trim().length < 8 ? 'Enter your full delivery address' : '') : setErr(f.address, '')
  ].every(Boolean);
  if (!ok) return;
  const t = totals();
  const lines = Object.entries(cart).map(([id, q]) => `${q} x ${byId(id).name} (${money(byId(id).price * q)})`);
  const msg = [`*DEMO ORDER: ${CONFIG.cafeName} concept demo, not a real order*`, '', ...lines, '',
    `Subtotal: ${money(t.subtotal)}`, t.fee ? `Delivery fee: ${money(t.fee)}` : '', `*Total: ${money(t.total)}*`, '',
    `Type: ${orderType()}`, `Name: ${f.name.value.trim()}`, `Phone: ${f.phone.value.trim()}`,
    del ? `Address: ${f.address.value.trim()}` : '', f.notes.value.trim() ? `Notes: ${f.notes.value.trim()}` : ''
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  window.open(waLink(msg), '_blank', 'noopener');
  toast('Opening WhatsApp. Demo only, no order is placed.');
});

/* ---------- Reservation ---------- */
const rf = $('#reserveForm');
(function initReserve() {
  const time = rf.elements.time;
  for (let h = CONFIG.openHour; h <= CONFIG.closeHour; h++) for (const m of ['00', '30']) {
    const v = `${String(h).padStart(2, '0')}:${m}`; time.add(new Option(v, v));
  }
  const g = rf.elements.guests;
  for (let i = 1; i <= CONFIG.maxGuests; i++) g.add(new Option(i === 1 ? '1 guest' : `${i} guests`, i));
  g.value = 2;
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  rf.elements.date.min = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
})();
rf.addEventListener('submit', e => {
  e.preventDefault();
  const f = rf.elements;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const picked = f.date.value ? new Date(f.date.value + 'T00:00:00') : null;
  const ok = [
    setErr(f.name, f.name.value.trim().length < 2 ? 'Enter your name' : ''),
    setErr(f.phone, !phoneOK(f.phone.value) ? 'Enter a valid phone number (7 to 15 digits)' : ''),
    setErr(f.date, !picked ? 'Choose a date' : picked < today ? 'Choose today or a future date' : ''),
    setErr(f.time, !f.time.value ? 'Choose a time' : ''),
    setErr(f.guests, !f.guests.value ? 'Choose party size' : '')
  ].every(Boolean);
  if (!ok) { toast('Please fix the highlighted fields'); return; }
  const msg = [`*DEMO RESERVATION REQUEST: ${CONFIG.cafeName} concept demo*`, '',
    `Name: ${f.name.value.trim()}`, `Phone: ${f.phone.value.trim()}`, `Date: ${f.date.value}`, `Time: ${f.time.value}`,
    `Guests: ${f.guests.value}`, f.notes.value.trim() ? `Requests: ${f.notes.value.trim()}` : '', '',
    'Please confirm availability. This request is not a confirmed booking.'].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
  window.open(waLink(msg), '_blank', 'noopener');
  toast('Opening WhatsApp. This is a request, not a confirmed booking.');
});
$$('input,select,textarea', rf).forEach(el => el.addEventListener('input', () => setErr(el, '')));
$$('input,textarea', of).forEach(el => el.addEventListener('input', () => setErr(el, '')));

/* ---------- Mobile nav ---------- */
const burger = $('#burger'), links = $('#menuLinks');
function closeNav() { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
burger.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : '';
});
$$('a', links).forEach(a => a.addEventListener('click', closeNav));
window.addEventListener('resize', () => { if (innerWidth > 860) closeNav(); });

/* ---------- Init ---------- */
$('#waContact').href = waLink(`Hello ${CONFIG.cafeName}! (concept demo message)`);
renderFilters(); renderMenu(); renderFeatured(); renderGallery(); renderCart();
