'use strict';

const menu = [
  { id: 1, name: 'Nasi Seafood Rempah', category: 'Makanan', price: 68000, image: 'rice', tag: 'Andalan', description: 'Nasi berbumbu dengan udang, sayuran, dan perasan lemon.' },
  { id: 2, name: 'Grill Spesial', category: 'Makanan', price: 89000, image: 'grill', tag: 'Favorit', description: 'Aneka daging panggang, sayuran, dan saus pilihan.' },
  { id: 3, name: 'Ramen Udang', category: 'Makanan', price: 59000, image: 'noodles', tag: 'Hangat', description: 'Mi kuah dengan udang, telur, dan sayuran hijau.' },
  { id: 4, name: 'Salad Segar', category: 'Makanan', price: 49000, image: 'salad', tag: 'Ringan', description: 'Sayuran segar, protein panggang, dan saus ringan.' },
  { id: 5, name: 'Sup Tomat', category: 'Makanan', price: 39000, image: 'soup', tag: 'Hangat', description: 'Sup tomat lembut dengan taburan herba dan biji panggang.' },
  { id: 6, name: 'Brownie Es Krim', category: 'Dessert', price: 42000, image: 'dessert', tag: 'Manis', description: 'Brownie cokelat dengan es krim dan saus karamel.' },
  { id: 7, name: 'Kue Cokelat', category: 'Dessert', price: 45000, image: 'cake', tag: 'Manis', description: 'Kue cokelat lembut dengan lapisan ganache.' },
  { id: 8, name: 'Caffè Latte', category: 'Minuman', price: 32000, image: 'coffee', tag: 'Kopi', description: 'Espresso dan susu hangat dengan tekstur lembut.' },
  { id: 9, name: 'Citrus Cooler', category: 'Minuman', price: 29000, image: 'citrus', tag: 'Segar', description: 'Minuman citrus dingin dengan sentuhan jeruk nipis.' },
  { id: 10, name: 'Teh Susu', category: 'Minuman', price: 26000, image: 'tea', tag: 'Hangat', description: 'Seduhan teh dengan susu, disajikan hangat.' }
];
const allergens = {
  1: 'Udang dan krustasea', 2: 'Saus dapat mengandung kedelai atau susu',
  3: 'Udang, telur, gandum, dan kedelai', 4: 'Bahan saus dan protein perlu dikonfirmasi',
  5: 'Kacang pohon (almond) pada penyajian contoh', 6: 'Susu, telur, dan gandum',
  7: 'Susu, telur, dan gandum', 8: 'Susu', 9: 'Konfirmasikan bahan sirup kepada staf', 10: 'Susu'
};
const $ = selector => document.querySelector(selector);
const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const money = value => 'Rp ' + value.toLocaleString('id-ID');
const readStore = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('sajirasa-' + key)) ?? fallback; }
  catch { return fallback; }
};
const writeStore = (key, value) => {
  try { localStorage.setItem('sajirasa-' + key, JSON.stringify(value)); return true; }
  catch { return false; }
};
const savedCart = readStore('cart', {});
let cart = Object.fromEntries(menu.filter(item => Number.isInteger(savedCart[item.id]) && savedCart[item.id] > 0)
  .map(item => [item.id, Math.min(99, savedCart[item.id])]));
const savedFavorites = readStore('favorites', []);
let favorites = new Set(Array.isArray(savedFavorites) ? savedFavorites.filter(id => menu.some(item => item.id === id)) : []);
let category = 'Semua';
let toastTimer;
function toast(message) {
  const box = $('#toast');
  box.textContent = message;
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), 2200);
}
function renderMenu() {
  const query = $('#search').value.trim().toLocaleLowerCase('id');
  let items = menu.filter(item =>
    (category === 'Semua' || (category === 'Favorit' ? favorites.has(item.id) : item.category === category)) &&
    (item.name + ' ' + item.description).toLocaleLowerCase('id').includes(query));
  const sort = $('#sort').value;
  if (sort === 'low') items.sort((a, b) => a.price - b.price);
  if (sort === 'high') items.sort((a, b) => b.price - a.price);
  if (sort === 'az') items.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  $('#menu-grid').innerHTML = items.map(item => `
    <article class="menu-card">
      <div class="card-photo">
        <button class="photo-button" data-detail="${item.id}" aria-label="Lihat detail ${item.name}"><img src="assets/${item.image}.jpg" alt="" loading="lazy" width="800" height="600"></button>
        <span class="card-tag">${item.tag}</span>
        <button class="favorite-btn" data-favorite="${item.id}" aria-label="Favoritkan ${item.name}" aria-pressed="${favorites.has(item.id)}">${icon('heart')}</button>
      </div>
      <div class="card-body">
        <h3><button class="title-button" data-detail="${item.id}">${item.name}</button></h3><p>${item.description}</p>
        <div class="card-bottom"><span class="price">${money(item.price)}</span>
          <button class="add-btn" data-add="${item.id}" aria-label="Tambah ${item.name} ke keranjang">+</button>
        </div>
      </div>
    </article>`).join('');
  $('#empty').hidden = items.length !== 0;
  $('#result-count').textContent = items.length + ' menu ditampilkan';
}
function selectCategory(value, scroll = false) {
  category = value;
  document.querySelectorAll('[data-category]').forEach(button => {
    const active = button.dataset.category === value;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (scroll) $('#search').value = '';
  renderMenu();
  if (scroll) $('#menu').scrollIntoView({ behavior: 'smooth' });
}
function cartItems() {
  return menu.filter(item => cart[item.id]).map(item => ({ ...item, quantity: cart[item.id] }));
}
function total() { return cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0); }
function updateCart() {
  writeStore('cart', cart);
  const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  $('#cart-count').textContent = count;
  $('#open-cart').setAttribute('aria-label', 'Buka keranjang, ' + count + ' item');
}
function changeQuantity(id, change) {
  if (!menu.some(item => item.id === id)) return;
  const quantity = Math.min(99, (cart[id] || 0) + change);
  if (quantity <= 0) delete cart[id];
  else cart[id] = quantity;
  updateCart();
}
const cartDialog = $('#cart-dialog');
const detailDialog = $('#detail-dialog');
function showDetail(id) {
  const item = menu.find(entry => entry.id === id);
  if (!item) return;
  $('#detail-content').innerHTML = `
    <img class="detail-photo" src="assets/${item.image}.jpg" alt="">
    <h3 class="detail-name">${item.name}</h3>
    <p class="muted">${item.description}</p>
    <div class="detail-allergens"><strong>Informasi alergen contoh</strong><p>${allergens[id]}.</p>
      <small>Konfirmasikan bahan dan risiko kontaminasi silang kepada staf.</small></div>
    <button class="button primary full" data-detail-add="${id}">Tambah ke keranjang · ${money(item.price)}</button>`;
  detailDialog.showModal();
}
function renderCart() {
  $('#cart-title').textContent = 'Keranjang';
  const items = cartItems();
  $('#cart-content').innerHTML = items.length ? `
    <div>${items.map(item => `
      <div class="cart-item"><img src="assets/${item.image}.jpg" alt="">
        <div class="cart-item-info"><strong>${item.name}</strong><span>${money(item.price * item.quantity)}</span>
          <div class="quantity"><button data-change="${item.id}" data-delta="-1" aria-label="Kurangi ${item.name}">−</button>
            <span>${item.quantity}</span><button data-change="${item.id}" data-delta="1" aria-label="Tambah ${item.name}">+</button></div>
        </div>
      </div>`).join('')}</div>
    <div class="cart-total"><span>Total</span><span>${money(total())}</span></div>
    <button class="button primary full" id="checkout">Lanjutkan pesanan</button>
    <p class="muted" style="margin-top:10px">Harga contoh. Pesanan berjalan dalam mode demo.</p>`
    : '<p class="empty-state">Keranjang masih kosong. Pilih menu untuk memulai.</p>';
}
function openCart() {
  renderCart();
  if (!cartDialog.open) cartDialog.showModal();
}
function showCheckout() {
  if (!cartItems().length) return renderCart();
  $('#cart-title').textContent = 'Detail pesanan';
  $('#cart-content').innerHTML = `
    <p class="muted">Lengkapi informasi berikut untuk menyimpan pesanan demo.</p>
    <form id="checkout-form">
      <label>Nama<input name="name" autocomplete="name" maxlength="80" required></label>
      <label>Jenis pesanan<select name="type" id="order-type"><option value="Makan di tempat">Makan di tempat</option><option value="Bawa pulang">Bawa pulang</option></select></label>
      <label id="table-label">Nomor meja<input name="table" type="number" min="1" max="999" required></label>
      <label>Catatan (opsional)<textarea name="notes" rows="3" maxlength="300"></textarea></label>
      <div class="cart-total"><span>Total</span><span>${money(total())}</span></div>
      <button class="button primary full" type="submit">Simpan pesanan demo</button>
      <button class="button secondary full" type="button" id="back-cart">Kembali</button>
    </form>`;
}
$('#menu-grid').addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  const favorite = event.target.closest('[data-favorite]');
  const detail = event.target.closest('[data-detail]');
  if (detail) showDetail(Number(detail.dataset.detail));
  if (add) {
    const id = Number(add.dataset.add);
    changeQuantity(id, 1);
    toast(menu.find(item => item.id === id).name + ' ditambahkan');
  }
  if (favorite) {
    const id = Number(favorite.dataset.favorite);
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    writeStore('favorites', [...favorites]);
    favorite.setAttribute('aria-pressed', String(favorites.has(id)));
    toast(favorites.has(id) ? 'Disimpan ke favorit' : 'Dihapus dari favorit');
    if (category === 'Favorit') renderMenu();
  }
});
detailDialog.addEventListener('click', event => {
  const add = event.target.closest('[data-detail-add]');
  if (!add) return;
  const id = Number(add.dataset.detailAdd);
  changeQuantity(id, 1);
  detailDialog.close();
  toast(menu.find(item => item.id === id).name + ' ditambahkan');
});
$('#categories').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (button) selectCategory(button.dataset.category);
});
$('#search').addEventListener('input', renderMenu);
$('#sort').addEventListener('change', renderMenu);
['#favorite-shortcut', '#mobile-favorites'].forEach(selector =>
  $(selector).addEventListener('click', () => selectCategory('Favorit', true)));
['#open-cart', '#mobile-cart'].forEach(selector => $(selector).addEventListener('click', openCart));
cartDialog.addEventListener('click', event => {
  const change = event.target.closest('[data-change]');
  if (change) {
    const id = Number(change.dataset.change);
    const delta = Number(change.dataset.delta);
    changeQuantity(id, delta);
    renderCart();
    const next = cartDialog.querySelector('[data-change="' + id + '"][data-delta="' + delta + '"]');
    if (next) next.focus();
    else cartDialog.querySelector('.close-dialog').focus();
  }
  if (event.target.closest('#checkout')) showCheckout();
  if (event.target.closest('#back-cart')) renderCart();
});
cartDialog.addEventListener('change', event => {
  if (event.target.id === 'order-type') {
    const table = $('#table-label');
    const dineIn = event.target.value === 'Makan di tempat';
    table.hidden = !dineIn;
    table.querySelector('input').required = dineIn;
  }
});
cartDialog.addEventListener('submit', event => {
  if (event.target.id !== 'checkout-form') return;
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(event.target));
  const order = { items: cartItems().map(({ id, quantity }) => ({ id, quantity })), total: total(), name: formData.name,
    notes: formData.notes, type: formData.type,
    table: formData.type === 'Makan di tempat' ? formData.table : null, created: new Date().toISOString() };
  const stored = writeStore('last-order', order);
  cart = {};
  updateCart();
  $('#cart-title').textContent = 'Pesanan demo';
  $('#cart-content').innerHTML = '<p class="empty-state">' +
    (stored ? 'Ringkasan pesanan tersimpan di perangkat ini.' : 'Ringkasan pesanan berhasil dibuat untuk sesi ini.') +
    ' Pesanan belum dikirim ke restoran.</p><button class="button primary full close-dialog" style="margin-top:16px">Selesai</button>';
});

const reserveDialog = $('#reserve-dialog');
const reserveForm = $('#reserve-form');
function localDate(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}
function updateTimes() {
  const date = reserveForm.elements.date.value;
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const select = reserveForm.elements.time;
  const previous = select.value;
  const slots = [];
  for (let minutes = 600; minutes < 1320; minutes += 30) {
    if (date === localDate(now) && minutes <= currentMinutes) continue;
    slots.push(String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
  }
  select.replaceChildren(...slots.map(slot => new Option(slot, slot)));
  if (slots.includes(previous)) select.value = previous;
  if (!slots.length) select.add(new Option('Pilih tanggal lain', ''));
}
document.querySelectorAll('.reserve-trigger').forEach(button => button.addEventListener('click', () => {
  $('#reserve-success')?.remove();
  reserveForm.hidden = false;
  reserveForm.style.display = '';
  reserveForm.elements.date.min = localDate(new Date());
  if (!reserveForm.elements.date.value || reserveForm.elements.date.value < reserveForm.elements.date.min)
    reserveForm.elements.date.value = reserveForm.elements.date.min;
  updateTimes();
  reserveDialog.showModal();
}));
reserveForm.elements.date.addEventListener('change', updateTimes);
reserveForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(reserveForm));
  if (!data.time || data.date < localDate(new Date())) {
    updateTimes();
    toast('Pilih tanggal dan jam yang tersedia');
    return;
  }
  const stored = writeStore('last-reservation', data);
  const success = document.createElement('div');
  success.id = 'reserve-success';
  success.className = 'empty-state';
  success.textContent = (stored ? 'Detail kunjungan tersimpan' : 'Detail kunjungan dibuat') +
    ' untuk demo, ' + data.date + ' pukul ' + data.time + '. Reservasi belum dikirim ke restoran.';
  reserveForm.style.display = 'none';
  $('#reserve-content').append(success);
  reserveForm.reset();
});
document.addEventListener('click', event => {
  const close = event.target.closest('.close-dialog');
  if (close) close.closest('dialog').close();
});
[cartDialog, reserveDialog, detailDialog].forEach(dialog => {
  dialog.setAttribute('aria-label', dialog === cartDialog ? 'Keranjang dan pesanan' : dialog === reserveDialog ? 'Reservasi meja' : 'Detail menu');
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
updateCart();
renderMenu();
